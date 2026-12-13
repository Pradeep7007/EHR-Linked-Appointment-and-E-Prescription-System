const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    clinicalNote: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ClinicalNote',
      default: null,
    },
    medicationName: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    frequency: { type: String, required: true, trim: true },
    route: {
      type: String,
      enum: ['Oral', 'IV', 'IM', 'Topical', 'Inhaled', 'Subcutaneous'],
      default: 'Oral',
    },
    durationDays: { type: Number, default: 7, min: 1 },
    refills: { type: Number, default: 0, min: 0 },
    instructions: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['active', 'completed', 'discontinued'],
      default: 'active',
    },
    prescribedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Prescription', prescriptionSchema);

