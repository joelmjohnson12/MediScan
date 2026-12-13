const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { runSafetyGate } = require('../services/safetyGate');

const router = express.Router();
router.use(requireAuth);

// Stage 1: Barcode / QR / PZN / GTIN / Name lookup returns candidate(s) for patient confirmation
router.get('/lookup', async (req, res, next) => {
  try {
    const code = String(req.query.code || '').trim();
    if (!code) {
      return res.status(400).json({ error: 'Please enter or scan a barcode, QR code, PZN, or medicine name.' });
    }
    const matches = await db.findMedicationByCodeOrQuery(code);
    return res.json({
      query: code,
      matches: matches.map((m) => ({
        id: m.id,
        pzn: m.pzn,
        gtin: m.gtin,
        name: m.name,
        active_ingredient: m.active_ingredient,
        strength: m.strength,
        dosage_form: m.dosage_form,
        manufacturer: m.manufacturer,
        verified_status: m.verified_status
      }))
    });
  } catch (err) {
    return next(err);
  }
});

// Stages 2-5: After patient confirms exact product, retrieve structured leaflet & run Safety Gate
router.get('/:id/summary', async (req, res, next) => {
  try {
    const lang = req.query.lang === 'de' ? 'de' : 'en';
    const med = await db.getMedicationById(req.params.id);
    if (!med) return res.status(404).json({ error: 'Medication not found.' });

    const safety = runSafetyGate(med, lang);
    if (!safety.passed) {
      return res.json({
        confirmed: true,
        safety,
        medication: {
          id: med.id,
          pzn: med.pzn,
          gtin: med.gtin,
          name: med.name,
          strength: med.strength,
          dosage_form: med.dosage_form,
          source_name: med.source_name
        },
        summary: null
      });
    }

    const sections = lang === 'de' ? med.sections_de : med.sections_en;
    return res.json({
      confirmed: true,
      safety,
      lang,
      medication: {
        id: med.id,
        pzn: med.pzn,
        gtin: med.gtin,
        name: med.name,
        active_ingredient: med.active_ingredient,
        strength: med.strength,
        dosage_form: med.dosage_form,
        manufacturer: med.manufacturer,
        source_name: med.source_name,
        source_date: med.source_date,
        original_leaflet_url: med.original_leaflet_url
      },
      summary: sections,
      original: {
        warnings: med.original_warnings,
        side_effects: med.original_side_effects
      }
    });
  } catch (err) {
    return next(err);
  }
});

// Stage 3 Leaflet-Grounded Q&A: answers only from this product's approved leaflet entries
router.post('/:id/ask', async (req, res, next) => {
  try {
    const lang = req.body && req.body.lang === 'de' ? 'de' : 'en';
    const question = String((req.body && req.body.question) || '').trim().toLowerCase();
    if (!question) {
      return res.status(400).json({ error: 'Please enter a question about this medicine.' });
    }

    const med = await db.getMedicationById(req.params.id);
    if (!med) return res.status(404).json({ error: 'Medication not found.' });

    const safety = runSafetyGate(med, lang);
    if (!safety.passed) {
      return res.json({ answered: false, answer: safety.referralMessage });
    }

    const hit = (med.qa_entries || []).find((entry) =>
      (entry.keywords || []).some((kw) => question.includes(String(kw).toLowerCase()))
    );

    if (hit) {
      return res.json({
        answered: true,
        source: `${med.source_name} (${med.source_date})`,
        answer: lang === 'de' ? hit.answer_de : hit.answer_en
      });
    }

    const fallback = lang === 'de'
      ? `Zu dieser Frage liegt kein direkter Eintrag in den strukturierten Abschnitten von ${med.name} vor. Bitte pruefen Sie die Original-Packungsbeilage oder fragen Sie Ihren Arzt oder Apotheker.`
      : `This specific question is not covered in the structured leaflet sections for ${med.name}. Please check the original package leaflet or ask your pharmacist or doctor.`;

    return res.json({ answered: false, source: `${med.source_name} (${med.source_date})`, answer: fallback });
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const medications = await db.listMedications(req.query.search || '');
    return res.json({ medications });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only catalog administrators can add medicines.' });
    }
    const body = req.body || {};
    if (!body.pzn || !body.gtin || !body.name || !body.active_ingredient || !body.strength || !body.dosage_form) {
      return res.status(400).json({ error: 'PZN, GTIN, name, active ingredient, strength, and dosage form are required.' });
    }
    const created = await db.createMedication(body);
    return res.status(201).json({ medication: created });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only catalog administrators can edit medicines.' });
    }
    const updated = await db.updateMedication(req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Medication not found.' });
    return res.json({ medication: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only catalog administrators can delete medicines.' });
    }
    const deleted = await db.deleteMedication(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Medication not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
