const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const items = await db.listSavedMedications(req.user.id);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { medication_id, personal_note, schedule_label } = req.body || {};
    if (!medication_id) {
      return res.status(400).json({ error: 'medication_id is required.' });
    }
    const med = await db.getMedicationById(medication_id);
    if (!med) return res.status(404).json({ error: 'Medication not found.' });

    const saved = await db.saveMedicationForUser(req.user.id, {
      medication_id,
      personal_note: personal_note ? String(personal_note).trim() : '',
      schedule_label: schedule_label ? String(schedule_label).trim() : ''
    });
    return res.status(201).json({ item: saved });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { personal_note, schedule_label } = req.body || {};
    const updated = await db.updateSavedMedication(req.params.id, req.user.id, {
      personal_note,
      schedule_label
    });
    if (!updated) return res.status(404).json({ error: 'Saved medication not found.' });
    return res.json({ item: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await db.deleteSavedMedication(req.params.id, req.user.id);
    if (!deleted) return res.status(404).json({ error: 'Saved medication not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
