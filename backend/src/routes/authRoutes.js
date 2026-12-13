const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, specialty, department, phone, licenseNumber } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const allowedRoles = ['doctor', 'nurse', 'receptionist'];
    const safeRole = allowedRoles.includes(role) ? role : 'doctor';

    const user = await User.create({
      name,
      email,
      password,
      role: safeRole,
      specialty,
      department,
      phone,
      licenseNumber,
    });

    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const token = signToken(user);
    res.json({ token, user });
  } catch (error) {
    next(error);
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

router.get('/staff', protect, async (_req, res, next) => {
  try {
    const staff = await User.find({ isActive: true })
      .select('name email role specialty department phone licenseNumber')
      .sort({ name: 1 });
    res.json(staff);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

