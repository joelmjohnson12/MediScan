const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { SUS_BENCHMARK, SUS_QUESTIONS, calculateSusScore, interpretSusScore } = require('../services/susService');

const router = express.Router();

router.get('/questions', (_req, res) => {
  res.json({ benchmark: SUS_BENCHMARK, questions: SUS_QUESTIONS });
});

router.get('/', requireAuth, async (_req, res, next) => {
  try {
    const responses = await db.listSusResponses();
    const count = responses.length;
    const averageScore = count
      ? Number((responses.reduce((sum, r) => sum + Number(r.sus_score), 0) / count).toFixed(1))
      : null;

    return res.json({
      benchmark: SUS_BENCHMARK,
      count,
      averageScore,
      interpretation: interpretSusScore(averageScore),
      responses
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const susScore = calculateSusScore(body);
    const created = await db.createSusResponse({
      respondent_name: (body.respondent_name || req.user.full_name || 'Anonymous').trim(),
      respondent_role: (body.respondent_role || req.user.role || 'Evaluator').trim(),
      q1: Number(body.q1),
      q2: Number(body.q2),
      q3: Number(body.q3),
      q4: Number(body.q4),
      q5: Number(body.q5),
      q6: Number(body.q6),
      q7: Number(body.q7),
      q8: Number(body.q8),
      q9: Number(body.q9),
      q10: Number(body.q10),
      sus_score: susScore,
      comments: body.comments ? String(body.comments).trim() : ''
    });

    return res.status(201).json({
      response: created,
      interpretation: interpretSusScore(susScore)
    });
  } catch (err) {
    if (err.message.startsWith('Invalid rating')) {
      return res.status(400).json({ error: err.message });
    }
    return next(err);
  }
});

module.exports = router;
