const mongoose = require('mongoose');

const clinicalNoteSchema = new mongoose.Schema(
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
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      default: null,
    },
    visitDate: { type: Date, default: Date.now },
    chiefComplaint: { type: String, required: true, trim: true },
    vitals: {
      bpSystolic: { type: Number },
      bpDiastolic: { type: Number },
      heartRate: { type: Number },
      temperatureF: { type: Number },
      respiratoryRate: { type: Number },
      oxygenSaturation: { type: Number },
      weightKg: { type: Number },
    },
    soap: {
      subjective: { type: String, trim: true, default: '' },
      objective: { type: String, trim: true, default: '' },
      assessment: { type: String, trim: true, default: '' },
      plan: { type: String, trim: true, default: '' },
    },
    diagnoses: [
      {
        code: { type: String, trim: true },
        description: { type: String, trim: true },
      },
    ],
    labOrders: [
      {
        testName: { type: String, trim: true },
        status: {
          type: String,
          enum: ['ordered', 'in-progress', 'completed'],
          default: 'ordered',
        },
        result: { type: String, trim: true, default: '' },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('ClinicalNote', clinicalNoteSchema);

