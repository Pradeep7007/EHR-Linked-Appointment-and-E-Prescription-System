const express = require('express');
const Patient = require('../models/Patient');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const ClinicalNote = require('../models/ClinicalNote');
const Prescription = require('../models/Prescription');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/me', authorize('patient'), async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userAccount: req.user._id }).populate(
      'assignedDoctor',
      'name specialty department email phone'
    );
    if (!patient) {
      return res.status(404).json({ message: 'Patient chart is not linked to this account yet' });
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

router.get('/', authorize('admin', 'staff', 'doctor'), async (req, res, next) => {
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
      .populate('userAccount', 'email isActive role')
      .sort({ updatedAt: -1 });

    res.json(patients);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('assignedDoctor', 'name specialty department email phone')
      .populate('userAccount', 'email isActive role');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    if (req.user.role === 'patient') {
      if (!patient.userAccount || patient.userAccount._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied to another patient record' });
      }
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

router.post('/', authorize('staff'), async (req, res, next) => {
  try {
    const {
      role,
      accountPassword,
      createLoginAccount,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      bloodGroup,
      phone,
      email,
      address,
      emergencyContact,
      allergies,
      chronicConditions,
      insurance,
      assignedDoctor,
      status,
    } = req.body;

    if (role && role !== 'patient') {
      return res.status(403).json({
        message: 'Staff can only create patient accounts',
      });
    }

    let linkedUser = null;
    if (createLoginAccount || accountPassword) {
      if (!email || !accountPassword) {
        return res.status(400).json({
          message: 'Patient email and initial password are required to create a patient login account',
        });
      }
      if (accountPassword.length < 6) {
        return res.status(400).json({
          message: 'Patient password must be at least 6 characters',
        });
      }

      const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
      if (existingUser) {
        return res.status(409).json({ message: 'An account with this email already exists' });
      }

      linkedUser = await User.create({
        name: `${firstName} ${lastName}`.trim(),
        email: email.toLowerCase().trim(),
        password: accountPassword,
        role: 'patient',
        department: 'Patient Portal',
        phone: phone || '',
        isActive: true,
        createdBy: req.user._id,
      });
    }

    try {
      const patient = await Patient.create({
        userAccount: linkedUser ? linkedUser._id : null,
        firstName,
        lastName,
        dateOfBirth,
        gender,
        bloodGroup,
        phone,
        email,
        address,
        emergencyContact,
        allergies,
        chronicConditions,
        insurance,
        assignedDoctor: assignedDoctor || null,
        status,
      });

      const populated = await Patient.findById(patient._id)
        .populate('assignedDoctor', 'name specialty department')
        .populate('userAccount', 'email isActive role');

      res.status(201).json(populated);
    } catch (patientError) {
      if (linkedUser) {
        await User.findByIdAndDelete(linkedUser._id);
      }
      throw patientError;
    }
  } catch (error) {
    next(error);
  }
});

router.post('/:id/account', authorize('staff'), async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (role && role !== 'patient') {
      return res.status(403).json({ message: 'Staff can only create patient accounts' });
    }

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    if (patient.userAccount) {
      return res.status(409).json({ message: 'Patient already has a portal login account' });
    }

    const targetEmail = (email || patient.email || '').toLowerCase().trim();
    if (!targetEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: targetEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: `${patient.firstName} ${patient.lastName}`.trim(),
      email: targetEmail,
      password,
      role: 'patient',
      department: 'Patient Portal',
      phone: patient.phone || '',
      isActive: true,
      createdBy: req.user._id,
    });

    patient.userAccount = user._id;
    if (!patient.email) {
      patient.email = targetEmail;
    }
    await patient.save();

    const populated = await Patient.findById(patient._id)
      .populate('assignedDoctor', 'name specialty department')
      .populate('userAccount', 'email isActive role');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authorize('staff', 'doctor'), async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const staffFields = [
      'firstName',
      'lastName',
      'dateOfBirth',
      'gender',
      'bloodGroup',
      'phone',
      'email',
      'address',
      'emergencyContact',
      'insurance',
      'assignedDoctor',
      'status',
    ];
    const doctorFields = ['status', 'allergies', 'chronicConditions', 'assignedDoctor'];
    const allowedFields = req.user.role === 'staff' ? staffFields : doctorFields;

    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updated = await Patient.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('assignedDoctor', 'name specialty department')
      .populate('userAccount', 'email isActive role');

    if (req.user.role === 'staff' && updated.userAccount) {
      const userUpdates = {};
      if (updates.firstName !== undefined || updates.lastName !== undefined) {
        userUpdates.name = `${updated.firstName} ${updated.lastName}`.trim();
      }
      if (updates.phone !== undefined) {
        userUpdates.phone = updates.phone;
      }
      if (Object.keys(userUpdates).length > 0) {
        await User.findByIdAndUpdate(updated.userAccount._id, userUpdates);
      }
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authorize('admin', 'staff'), async (req, res, next) => {
  try {
    const deleted = await Patient.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    await Promise.all([
      Appointment.deleteMany({ patient: req.params.id }),
      ClinicalNote.deleteMany({ patient: req.params.id }),
      Prescription.deleteMany({ patient: req.params.id }),
      deleted.userAccount ? User.findByIdAndDelete(deleted.userAccount) : Promise.resolve(),
    ]);
    res.json({ message: 'Patient and related clinical records removed' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
