const express = require('express');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const MANAGED_ROLES = ['staff', 'doctor'];

router.use(protect, authorize('admin'));

router.get('/', async (req, res, next) => {
  try {
    const { role, status, search } = req.query;
    const query = { role: { $in: MANAGED_ROLES } };

    if (role && MANAGED_ROLES.includes(role)) {
      query.role = role;
    }

    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { email: regex },
        { department: regex },
        { specialty: regex },
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, email, password, role, specialty, department, phone, licenseNumber } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required' });
    }

    if (!MANAGED_ROLES.includes(role)) {
      return res.status(403).json({
        message: 'Admin can only create staff and doctor accounts',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      specialty: specialty || '',
      department: department || (role === 'doctor' ? 'General Medicine' : 'Administration & Admissions'),
      phone: phone || '',
      licenseNumber: licenseNumber || '',
      isActive: true,
      createdBy: req.user._id,
    });

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || !MANAGED_ROLES.includes(user.role)) {
      return res.status(404).json({ message: 'Staff or doctor account not found' });
    }

    const { name, email, role, specialty, department, phone, licenseNumber, password, isActive } = req.body;

    if (role !== undefined && !MANAGED_ROLES.includes(role)) {
      return res.status(403).json({
        message: 'Role can only be set to staff or doctor',
      });
    }

    if (email && email.toLowerCase().trim() !== user.email) {
      const duplicate = await User.findOne({ email: email.toLowerCase().trim() });
      if (duplicate) {
        return res.status(409).json({ message: 'Another account already uses this email' });
      }
      user.email = email.toLowerCase().trim();
    }

    if (name !== undefined) user.name = name;
    if (role !== undefined) user.role = role;
    if (specialty !== undefined) user.specialty = specialty;
    if (department !== undefined) user.department = department;
    if (phone !== undefined) user.phone = phone;
    if (licenseNumber !== undefined) user.licenseNumber = licenseNumber;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (password && password.trim().length > 0) {
      if (password.trim().length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      user.password = password;
    }

    await user.save();
    res.json(user);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || !MANAGED_ROLES.includes(user.role)) {
      return res.status(404).json({ message: 'Staff or doctor account not found' });
    }

    if (typeof req.body.isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive boolean value is required' });
    }

    user.isActive = req.body.isActive;
    await user.save();
    res.json(user);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

