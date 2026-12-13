const express = require('express');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const ClinicalNote = require('../models/ClinicalNote');
const Prescription = require('../models/Prescription');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ userAccount: req.user._id }).populate(
        'assignedDoctor',
        'name specialty department phone'
      );

      if (!patient) {
        return res.json({
          role: 'patient',
          patient: null,
          appointments: [],
          notes: [],
          prescriptions: [],
        });
      }

      const [appointments, notes, prescriptions] = await Promise.all([
        Appointment.find({ patient: patient._id })
          .populate('doctor', 'name specialty')
          .sort({ scheduledAt: 1 }),
        ClinicalNote.find({ patient: patient._id })
          .populate('doctor', 'name specialty')
          .sort({ visitDate: -1 }),
        Prescription.find({ patient: patient._id })
          .populate('doctor', 'name specialty')
          .sort({ prescribedAt: -1 }),
      ]);

      return res.json({
        role: 'patient',
        patient,
        appointments,
        notes,
        prescriptions,
      });
    }

    const [
      totalPatients,
      criticalPatients,
      activeAppointments,
      activePrescriptions,
      totalNotes,
      totalDoctors,
      totalStaff,
      inactiveAccounts,
      upcomingAppointments,
      recentNotes,
      criticalPatientsList,
    ] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ status: { $in: ['critical', 'inpatient'] } }),
      Appointment.countDocuments({ status: { $in: ['scheduled', 'checked-in', 'in-progress'] } }),
      Prescription.countDocuments({ status: 'active' }),
      ClinicalNote.countDocuments(),
      User.countDocuments({ role: 'doctor', isActive: true }),
      User.countDocuments({ role: 'staff', isActive: true }),
      User.countDocuments({ role: { $in: ['doctor', 'staff'] }, isActive: false }),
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
      role: req.user.role,
      stats: {
        totalPatients,
        criticalPatients,
        activeAppointments,
        activePrescriptions,
        totalNotes,
        totalDoctors,
        totalStaff,
        inactiveAccounts,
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
