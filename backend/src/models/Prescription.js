const mongoose = require('mongoose');

const PRESCRIPTION_CATEGORIES = [
  'Tablet',
  'Injection',
  'Capsule',
  'Syrup',
  'Inhaler',
  'Topical',
  'Drops',
  'IV Fluid',
  'Other',
];

const PRESCRIPTION_ROUTES = [
  'Oral',
  'IV',
  'IM',
  'Subcutaneous',
  'Topical',
  'Inhaled',
  'Ophthalmic',
  'Other',
];

const prescriptionItemSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: PRESCRIPTION_CATEGORIES,
      required: true,
      default: 'Tablet',
    },
    medicationName: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    frequency: { type: String, required: true, trim: true },
    route: {
      type: String,
      enum: PRESCRIPTION_ROUTES,
      default: 'Oral',
    },
    durationDays: { type: Number, default: 7, min: 1 },
    quantity: { type: Number, default: 1, min: 1 },
    instructions: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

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
    diagnosis: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    refills: { type: Number, default: 0, min: 0 },
    items: {
      type: [prescriptionItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one medication item is required in a prescription',
      },
    },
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
