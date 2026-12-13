const express = require('express');
const Prescription = require('../models/Prescription');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const { patientId, status } = req.query;
    const query = {};
    if (patientId) query.patient = patientId;
    if (status && status !== 'all') query.status = status;

    const prescriptions = await Prescription.find(query)
      .populate('patient', 'firstName lastName mrn allergies')
      .populate('doctor', 'name specialty')
      .sort({ prescribedAt: -1 });

    res.json(prescriptions);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const rx = await Prescription.create({
      ...req.body,
      doctor: req.body.doctor || req.user._id,
    });
    const populated = await Prescription.findById(rx._id)
      .populate('patient', 'firstName lastName mrn allergies')
      .populate('doctor', 'name specialty');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await Prescription.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('patient', 'firstName lastName mrn allergies')
      .populate('doctor', 'name specialty');

    if (!updated) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Prescription.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    res.json({ message: 'Prescription deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

