const express = require('express');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const ClinicalNote = require('../models/ClinicalNote');
const Prescription = require('../models/Prescription');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { firstName: regex },
        { lastName: regex },
        { mrn: regex },
        { phone: regex },
        { email: regex },
      ];
    }

    const patients = await Patient.find(query)
      .populate('assignedDoctor', 'name specialty department')
      .sort({ updatedAt: -1 });

    res.json(patients);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate(
      'assignedDoctor',
      'name specialty department email phone'
    );
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const [appointments, notes, prescriptions] = await Promise.all([
      Appointment.find({ patient: patient._id })
        .populate('doctor', 'name specialty')
        .sort({ scheduledAt: -1 }),
      ClinicalNote.find({ patient: patient._id })
        .populate('doctor', 'name specialty')
        .sort({ visitDate: -1 }),
      Prescription.find({ patient: patient._id })
        .populate('doctor', 'name specialty')
        .sort({ prescribedAt: -1 }),
    ]);

    res.json({ patient, appointments, notes, prescriptions });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.assignedDoctor) {
      payload.assignedDoctor = req.user._id;
    }
    const patient = await Patient.create(payload);
    const populated = await patient.populate('assignedDoctor', 'name specialty department');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const updated = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('assignedDoctor', 'name specialty department');

    if (!updated) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Patient.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    await Promise.all([
      Appointment.deleteMany({ patient: req.params.id }),
      ClinicalNote.deleteMany({ patient: req.params.id }),
      Prescription.deleteMany({ patient: req.params.id }),
    ]);
    res.json({ message: 'Patient and related clinical records removed' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

