const express = require('express');
const ClinicalNote = require('../models/ClinicalNote');
const Patient = require('../models/Patient');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const { patientId } = req.query;
    const query = {};

    if (req.user.role === 'patient') {
      const ownPatient = await Patient.findOne({ userAccount: req.user._id });
      if (!ownPatient) {
        return res.json([]);
      }
      query.patient = ownPatient._id;
    } else if (patientId) {
      query.patient = patientId;
    }

    const notes = await ClinicalNote.find(query)
      .populate('patient', 'firstName lastName mrn')
      .populate('doctor', 'name specialty')
      .sort({ visitDate: -1 });

    res.json(notes);
  } catch (error) {
    next(error);
  }
});

router.post('/', authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const note = await ClinicalNote.create({
      ...req.body,
      doctor: req.body.doctor || req.user._id,
    });
    const populated = await ClinicalNote.findById(note._id)
      .populate('patient', 'firstName lastName mrn')
      .populate('doctor', 'name specialty');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const updated = await ClinicalNote.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('patient', 'firstName lastName mrn')
      .populate('doctor', 'name specialty');

    if (!updated) {
      return res.status(404).json({ message: 'Clinical note not found' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const deleted = await ClinicalNote.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Clinical note not found' });
    }
    res.json({ message: 'Clinical note deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
