const express = require('express');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const { status, patientId, doctorId } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;
    if (doctorId) query.doctor = doctorId;

    if (req.user.role === 'patient') {
      const ownPatient = await Patient.findOne({ userAccount: req.user._id });
      if (!ownPatient) {
        return res.json([]);
      }
      query.patient = ownPatient._id;
    } else if (patientId) {
      query.patient = patientId;
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName mrn phone status')
      .populate('doctor', 'name specialty department')
      .sort({ scheduledAt: 1 });

    res.json(appointments);
  } catch (error) {
    next(error);
  }
});

router.post('/', authorize('admin', 'staff', 'doctor'), async (req, res, next) => {
  try {
    const appointment = await Appointment.create({
      ...req.body,
      doctor: req.body.doctor || req.user._id,
      createdBy: req.user._id,
    });
    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'firstName lastName mrn phone status')
      .populate('doctor', 'name specialty department');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authorize('admin', 'staff', 'doctor'), async (req, res, next) => {
  try {
    const updated = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('patient', 'firstName lastName mrn phone status')
      .populate('doctor', 'name specialty department');

    if (!updated) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', authorize('admin', 'staff', 'doctor'), async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('patient', 'firstName lastName mrn phone status')
      .populate('doctor', 'name specialty department');

    if (!updated) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authorize('admin', 'staff', 'doctor'), async (req, res, next) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json({ message: 'Appointment deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
