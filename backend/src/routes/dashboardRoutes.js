const express = require('express');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const ClinicalNote = require('../models/ClinicalNote');
const Prescription = require('../models/Prescription');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (_req, res, next) => {
  try {
    const [
      totalPatients,
      criticalPatients,
      activeAppointments,
      activePrescriptions,
      totalNotes,
      upcomingAppointments,
      recentNotes,
      criticalPatientsList,
    ] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ status: { $in: ['critical', 'inpatient'] } }),
      Appointment.countDocuments({ status: { $in: ['scheduled', 'checked-in', 'in-progress'] } }),
      Prescription.countDocuments({ status: 'active' }),
      ClinicalNote.countDocuments(),
      Appointment.find({ status: { $ne: 'cancelled' } })
        .populate('patient', 'firstName lastName mrn status')
        .populate('doctor', 'name specialty')
        .sort({ scheduledAt: 1 })
        .limit(6),
      ClinicalNote.find()
        .populate('patient', 'firstName lastName mrn')
        .populate('doctor', 'name specialty')
        .sort({ visitDate: -1 })
        .limit(5),
      Patient.find({ status: { $in: ['critical', 'inpatient'] } })
        .populate('assignedDoctor', 'name')
        .sort({ updatedAt: -1 })
        .limit(5),
    ]);

    res.json({
      stats: {
        totalPatients,
        criticalPatients,
        activeAppointments,
        activePrescriptions,
        totalNotes,
      },
      upcomingAppointments,
      recentNotes,
      criticalPatientsList,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

