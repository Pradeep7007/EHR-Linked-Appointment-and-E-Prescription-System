const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    mrn: { type: String, unique: true, trim: true },
    userAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
      default: 'Unknown',
    },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    emergencyContact: {
      name: { type: String, trim: true, default: '' },
      relationship: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
    },
    allergies: [{ type: String, trim: true }],
    chronicConditions: [{ type: String, trim: true }],
    insurance: {
      provider: { type: String, trim: true, default: '' },
      policyNumber: { type: String, trim: true, default: '' },
    },
    assignedDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'outpatient', 'inpatient', 'critical', 'discharged'],
      default: 'active',
    },
  },
  { timestamps: true }
);

patientSchema.pre('save', async function (next) {
  if (!this.mrn) {
    const randomPart = Math.floor(10000 + Math.random() * 90000);
    const timePart = String(Date.now()).slice(-3);
    this.mrn = `MRN-${randomPart}${timePart}`;
  }
  next();
});

module.exports = mongoose.model('Patient', patientSchema);
