import React from 'react';

const CATEGORY_BADGE_MAP = {
  Tablet: 'cl-badge-info',
  Injection: 'cl-badge-danger',
  Capsule: 'cl-badge-teal',
  Syrup: 'cl-badge-warning',
  Inhaler: 'cl-badge-success',
  'IV Fluid': 'cl-badge-danger',
};

export function CategoryBadge({ category }) {
  const tone = CATEGORY_BADGE_MAP[category] || 'cl-badge-neutral';
  return <span className={`cl-badge ${tone}`}>{category || 'Medication'}</span>;
}

export function getPrescriptionItems(rx) {
  if (Array.isArray(rx?.items) && rx.items.length > 0) {
    return rx.items;
  }
  if (rx?.medicationName) {
    return [
      {
        category: rx.category || 'Tablet',
        medicationName: rx.medicationName,
        dosage: rx.dosage,
        frequency: rx.frequency,
        route: rx.route || 'Oral',
        durationDays: rx.durationDays || 7,
        quantity: rx.quantity || 1,
        instructions: rx.instructions || '',
      },
    ];
  }
  return [];
}

export default function PrescriptionItemsList({ rx }) {
  const items = getPrescriptionItems(rx);

  return (
    <div className="d-grid gap-2">
      {items.map((item, idx) => (
        <div key={idx} className="d-flex flex-wrap align-items-baseline gap-2 small">
          <CategoryBadge category={item.category} />
          <span className="fw-semibold text-dark">{item.medicationName}</span>
          <span className="text-secondary">
            {item.dosage} ({item.route})
          </span>
          <span className="text-muted">• {item.frequency}</span>
          <span className="text-muted tabular-nums">
            • {item.durationDays}d (Qty: {item.quantity || 1})
          </span>
          {item.instructions && <span className="text-muted">— {item.instructions}</span>}
        </div>
      ))}
    </div>
  );
}

