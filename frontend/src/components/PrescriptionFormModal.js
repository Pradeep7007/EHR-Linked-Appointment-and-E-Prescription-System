import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import ModalShell from './ModalShell';
import { ErrorAlert } from './FeedbackStates';

export const PRESCRIPTION_CATEGORIES = [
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

const CATEGORY_DEFAULT_ROUTE = {
  Tablet: 'Oral',
  Injection: 'IV',
  Capsule: 'Oral',
  Syrup: 'Oral',
  Inhaler: 'Inhaled',
  Topical: 'Topical',
  Drops: 'Ophthalmic',
  'IV Fluid': 'IV',
  Other: 'Oral',
};

const CATEGORY_PRESETS = {
  Tablet: [
    { medicationName: 'Paracetamol', dosage: '500 mg', frequency: '1-0-1 (Twice daily)', durationDays: 5, quantity: 10 },
    { medicationName: 'Amoxicillin', dosage: '500 mg', frequency: '1-1-1 (Every 8 hrs)', durationDays: 7, quantity: 21 },
    { medicationName: 'Metformin ER', dosage: '500 mg', frequency: '1-0-1 with meals', durationDays: 30, quantity: 60 },
    { medicationName: 'Lisinopril', dosage: '10 mg', frequency: 'Once daily', durationDays: 30, quantity: 30 },
    { medicationName: 'Atorvastatin', dosage: '20 mg', frequency: 'Once daily at bedtime', durationDays: 30, quantity: 30 },
  ],
  Injection: [
    { medicationName: 'Ceftriaxone', dosage: '1 g', frequency: 'Every 12 hours', route: 'IV', durationDays: 3, quantity: 6 },
    { medicationName: 'Pantoprazole', dosage: '40 mg', frequency: 'Once daily', route: 'IV', durationDays: 3, quantity: 3 },
    { medicationName: 'Ondansetron', dosage: '4 mg', frequency: 'Every 8 hrs PRN', route: 'IV', durationDays: 2, quantity: 6 },
    { medicationName: 'Ketorolac', dosage: '30 mg', frequency: 'STAT / Every 6 hrs PRN', route: 'IM', durationDays: 2, quantity: 4 },
    { medicationName: 'Insulin Regular', dosage: '10 Units', frequency: 'Sliding scale AC/HS', route: 'Subcutaneous', durationDays: 7, quantity: 1 },
  ],
  Capsule: [
    { medicationName: 'Omeprazole', dosage: '20 mg', frequency: 'Once daily before breakfast', durationDays: 14, quantity: 14 },
    { medicationName: 'Doxycycline', dosage: '100 mg', frequency: 'Twice daily', durationDays: 7, quantity: 14 },
  ],
  Syrup: [
    { medicationName: 'Azithromycin Suspension', dosage: '200 mg/5ml', frequency: '5 ml once daily', durationDays: 5, quantity: 1 },
    { medicationName: 'Cough Expectorant Syrup', dosage: '10 ml', frequency: 'Three times daily', durationDays: 5, quantity: 1 },
  ],
  Inhaler: [
    { medicationName: 'Albuterol HFA Inhaler', dosage: '90 mcg/actuation', frequency: '2 puffs q4-6h PRN', durationDays: 30, quantity: 1 },
  ],
  Topical: [
    { medicationName: 'Mupirocin 2% Ointment', dosage: 'Thin layer', frequency: 'Apply twice daily', durationDays: 7, quantity: 1 },
  ],
  Drops: [
    { medicationName: 'Ciprofloxacin Eye Drops', dosage: '1-2 drops', frequency: 'Every 6 hours', durationDays: 7, quantity: 1 },
  ],
  'IV Fluid': [
    { medicationName: 'Normal Saline 0.9%', dosage: '500 ml', frequency: 'Over 4 hours', route: 'IV', durationDays: 1, quantity: 1 },
  ],
  Other: [],
};

const ROUTE_OPTIONS = ['Oral', 'IV', 'IM', 'Subcutaneous', 'Topical', 'Inhaled', 'Ophthalmic', 'Other'];

function buildEmptyItem(category = 'Tablet') {
  return {
    category,
    medicationName: '',
    dosage: '',
    frequency: '',
    route: CATEGORY_DEFAULT_ROUTE[category] || 'Oral',
    durationDays: category === 'Injection' ? 3 : 7,
    quantity: 1,
    instructions: '',
  };
}

export default function PrescriptionFormModal({
  open,
  onClose,
  onSubmit,
  patients = [],
  fixedPatient = null,
}) {
  const [patientId, setPatientId] = useState(fixedPatient?._id || '');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [refills, setRefills] = useState(0);
  const [items, setItems] = useState([buildEmptyItem('Tablet')]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const activePatient = fixedPatient || patients.find((p) => p._id === patientId);

  const updateItem = (index, patch) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const handleCategoryChange = (index, nextCategory) => {
    updateItem(index, {
      category: nextCategory,
      route: CATEGORY_DEFAULT_ROUTE[nextCategory] || 'Oral',
    });
  };

  const handlePresetApply = (index, presetName) => {
    const row = items[index];
    const preset = (CATEGORY_PRESETS[row.category] || []).find((p) => p.medicationName === presetName);
    if (!preset) return;
    updateItem(index, {
      medicationName: preset.medicationName,
      dosage: preset.dosage,
      frequency: preset.frequency,
      route: preset.route || CATEGORY_DEFAULT_ROUTE[row.category] || 'Oral',
      durationDays: preset.durationDays,
      quantity: preset.quantity,
    });
  };

  const addItem = (category) => {
    setItems((prev) => [...prev, buildEmptyItem(category)]);
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const targetPatient = fixedPatient?._id || patientId;
    if (!targetPatient) {
      setError('Please select a patient.');
      return;
    }
    if (items.length === 0) {
      setError('Add at least one tablet, injection, or medication.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        patient: targetPatient,
        diagnosis,
        notes,
        refills: Number(refills),
        items: items.map((item) => ({
          ...item,
          durationDays: Number(item.durationDays) || 1,
          quantity: Number(item.quantity) || 1,
        })),
      });
      setDiagnosis('');
      setNotes('');
      setRefills(0);
      setItems([buildEmptyItem('Tablet')]);
      if (!fixedPatient) setPatientId('');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title="Issue Multi-Item Prescription" onClose={onClose} maxWidth={860}>
      {error && (
        <div className="mb-3">
          <ErrorAlert message={error} onDismiss={() => setError('')} />
        </div>
      )}

      {activePatient?.allergies?.length > 0 && activePatient.allergies[0] !== 'None known' && (
        <div className="alert alert-danger small py-2 mb-3">
          <strong>Allergy Warning:</strong> {activePatient.firstName} {activePatient.lastName} is allergic to{' '}
          {activePatient.allergies.join(', ')}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="d-grid gap-3">
        <div className="row g-3">
          {!fixedPatient && (
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Patient *</label>
              <select
                className="form-select"
                required
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              >
                <option value="">Select patient...</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.firstName} {p.lastName} ({p.mrn})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={fixedPatient ? 'col-md-8' : 'col-md-4'}>
            <label className="form-label small fw-semibold mb-1">Diagnosis / Indication</label>
            <input
              className="form-control"
              placeholder="e.g., Acute bacterial bronchitis"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
            />
          </div>

          <div className={fixedPatient ? 'col-md-4' : 'col-md-2'}>
            <label className="form-label small fw-semibold mb-1">Refills</label>
            <input
              type="number"
              className="form-control"
              min={0}
              value={refills}
              onChange={(e) => setRefills(e.target.value)}
            />
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top">
          <div className="cl-form-section border-0 m-0 p-0">
            Medications by Category ({items.length})
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
              onClick={() => addItem('Tablet')}
            >
              <Plus size={14} /> Add Tablet
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
              onClick={() => addItem('Injection')}
            >
              <Plus size={14} /> Add Injection
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
              onClick={() => addItem('Capsule')}
            >
              <Plus size={14} /> Add Other
            </button>
          </div>
        </div>

        <div className="d-grid gap-3">
          {items.map((item, idx) => {
            const presets = CATEGORY_PRESETS[item.category] || [];
            return (
              <div key={idx} className="p-3 border rounded bg-light">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold text-dark">
                    Item #{idx + 1} — {item.category}
                  </span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                      onClick={() => removeItem(idx)}
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  )}
                </div>

                <div className="row g-2">
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold mb-1">Category *</label>
                    <select
                      className="form-select form-select-sm"
                      value={item.category}
                      onChange={(e) => handleCategoryChange(idx, e.target.value)}
                    >
                      {PRESCRIPTION_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {presets.length > 0 && (
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold mb-1">Quick Select ({item.category})</label>
                      <select
                        className="form-select form-select-sm"
                        value=""
                        onChange={(e) => handlePresetApply(idx, e.target.value)}
                      >
                        <option value="">Choose common {item.category.toLowerCase()}...</option>
                        {presets.map((p) => (
                          <option key={p.medicationName} value={p.medicationName}>
                            {p.medicationName} ({p.dosage})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className={presets.length > 0 ? 'col-md-5' : 'col-md-9'}>
                    <label className="form-label small fw-semibold mb-1">Medication Name *</label>
                    <input
                      className="form-control form-control-sm"
                      required
                      placeholder={`Enter ${item.category.toLowerCase()} name`}
                      value={item.medicationName}
                      onChange={(e) => updateItem(idx, { medicationName: e.target.value })}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-semibold mb-1">Dosage *</label>
                    <input
                      className="form-control form-control-sm"
                      required
                      placeholder={item.category === 'Injection' ? '1 g / 4 mg' : '500 mg'}
                      value={item.dosage}
                      onChange={(e) => updateItem(idx, { dosage: e.target.value })}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-semibold mb-1">Route</label>
                    <select
                      className="form-select form-select-sm"
                      value={item.route}
                      onChange={(e) => updateItem(idx, { route: e.target.value })}
                    >
                      {ROUTE_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold mb-1">Frequency *</label>
                    <input
                      className="form-control form-control-sm"
                      required
                      placeholder="1-0-1 / Every 12 hrs"
                      value={item.frequency}
                      onChange={(e) => updateItem(idx, { frequency: e.target.value })}
                    />
                  </div>

                  <div className="col-6 col-md-1">
                    <label className="form-label small fw-semibold mb-1">Days</label>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      min={1}
                      value={item.durationDays}
                      onChange={(e) => updateItem(idx, { durationDays: e.target.value })}
                    />
                  </div>

                  <div className="col-6 col-md-1">
                    <label className="form-label small fw-semibold mb-1">Qty</label>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => updateItem(idx, { quantity: e.target.value })}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold mb-1">Administration Instructions</label>
                    <input
                      className="form-control form-control-sm"
                      placeholder={
                        item.category === 'Injection'
                          ? 'e.g., Slow IV infusion over 15 minutes'
                          : 'e.g., Take after meals'
                      }
                      value={item.instructions}
                      onChange={(e) => updateItem(idx, { instructions: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <label className="form-label small fw-semibold mb-1">General Prescription Notes</label>
          <textarea
            rows={2}
            className="form-control"
            placeholder="Follow-up or pharmacy notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="d-flex justify-content-end gap-2 pt-2 border-top">
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-sm btn-carelink" disabled={saving}>
            {saving ? 'Issuing...' : `Issue Prescription (${items.length} ${items.length === 1 ? 'item' : 'items'})`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

