const User = require('./models/User');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');
const ClinicalNote = require('./models/ClinicalNote');
const Prescription = require('./models/Prescription');

async function ensureInitialAdmin() {
  const existingAdmin = await User.findOne({ role: 'admin' });
  if (existingAdmin) {
    return existingAdmin;
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@carelink.org';
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminCareLink!2026';
  const adminName = process.env.ADMIN_NAME || 'System Administrator';

  return User.create({
    name: adminName,
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
    specialty: 'Hospital Administration',
    department: 'Administration',
    phone: '(555) 201-4400',
    isActive: true,
  });
}

async function seedIfEmpty() {
  const adminUser = await ensureInitialAdmin();

  const nonAdminCount = await User.countDocuments({ role: { $ne: 'admin' } });
  if (nonAdminCount > 0) {
    return { seeded: false, message: 'Database already contains hospital data.', adminEmail: adminUser.email };
  }

  const [drVance, drChen, staffMember, patientUser] = await User.create([
    {
      name: 'Dr. Elena Vance',
      email: 'elena.vance@carelink.org',
      password: 'Password123!',
      role: 'doctor',
      specialty: 'Internal Medicine',
      department: 'Outpatient Medicine',
      phone: '(555) 201-4401',
      licenseNumber: 'MD-849201',
      createdBy: adminUser._id,
    },
    {
      name: 'Dr. Marcus Chen',
      email: 'marcus.chen@carelink.org',
      password: 'Password123!',
      role: 'doctor',
      specialty: 'Cardiology',
      department: 'Cardiovascular Center',
      phone: '(555) 201-4402',
      licenseNumber: 'MD-731940',
      createdBy: adminUser._id,
    },
    {
      name: 'Sarah Jenkins',
      email: 'sarah.jenkins@carelink.org',
      password: 'Password123!',
      role: 'staff',
      specialty: 'Patient Admissions & Coordination',
      department: 'Front Desk & Records',
      phone: '(555) 201-4410',
      createdBy: adminUser._id,
    },
    {
      name: 'Amelia Hart',
      email: 'amelia.hart@example.com',
      password: 'Password123!',
      role: 'patient',
      department: 'Patient Portal',
      phone: '(555) 390-1124',
      createdBy: adminUser._id,
    },
  ]);

  const patients = await Patient.create([
    {
      mrn: 'MRN-100421',
      userAccount: patientUser._id,
      firstName: 'Amelia',
      lastName: 'Hart',
      dateOfBirth: new Date('1984-05-14'),
      gender: 'Female',
      bloodGroup: 'A+',
      phone: '(555) 390-1124',
      email: 'amelia.hart@example.com',
      address: '412 Oakwood Ave, Austin, TX 78704',
      emergencyContact: { name: 'David Hart', relationship: 'Spouse', phone: '(555) 390-1125' },
      allergies: ['Penicillin', 'Latex'],
      chronicConditions: ['Hypertension', 'Type 2 Diabetes'],
      insurance: { provider: 'BlueCross BlueShield', policyNumber: 'BCBS-9920144' },
      assignedDoctor: drVance._id,
      status: 'active',
    },
    {
      mrn: 'MRN-100422',
      firstName: 'Robert',
      lastName: 'Kowalski',
      dateOfBirth: new Date('1959-11-02'),
      gender: 'Male',
      bloodGroup: 'O+',
      phone: '(555) 482-7731',
      email: 'robert.k@example.com',
      address: '89 Cedar Ridge Rd, Austin, TX 78745',
      emergencyContact: { name: 'Linda Kowalski', relationship: 'Wife', phone: '(555) 482-7732' },
      allergies: ['Sulfa drugs'],
      chronicConditions: ['Atrial Fibrillation', 'Hyperlipidemia'],
      insurance: { provider: 'Medicare Part B', policyNumber: 'MED-4410293' },
      assignedDoctor: drChen._id,
      status: 'critical',
    },
    {
      mrn: 'MRN-100423',
      firstName: 'Priya',
      lastName: 'Nair',
      dateOfBirth: new Date('1993-08-21'),
      gender: 'Female',
      bloodGroup: 'B+',
      phone: '(555) 619-8042',
      email: 'priya.nair@example.com',
      address: '215 Barton Springs Blvd, Austin, TX 78701',
      emergencyContact: { name: 'Arjun Nair', relationship: 'Brother', phone: '(555) 619-8049' },
      allergies: ['None known'],
      chronicConditions: ['Mild Intermittent Asthma'],
      insurance: { provider: 'Aetna PPO', policyNumber: 'AET-7732018' },
      assignedDoctor: drVance._id,
      status: 'outpatient',
    },
    {
      mrn: 'MRN-100424',
      firstName: 'James',
      lastName: 'Thornton',
      dateOfBirth: new Date('1972-02-19'),
      gender: 'Male',
      bloodGroup: 'AB-',
      phone: '(555) 741-3390',
      email: 'j.thornton@example.com',
      address: '1044 Congress Ave, Austin, TX 78701',
      emergencyContact: { name: 'Claire Thornton', relationship: 'Sister', phone: '(555) 741-3391' },
      allergies: ['Aspirin'],
      chronicConditions: ['Coronary Artery Disease'],
      insurance: { provider: 'UnitedHealthcare', policyNumber: 'UHC-5018274' },
      assignedDoctor: drChen._id,
      status: 'inpatient',
    },
  ]);

  const now = new Date();
  const addHours = (h) => new Date(now.getTime() + h * 3600 * 1000);

  const appointments = await Appointment.create([
    {
      patient: patients[0]._id,
      doctor: drVance._id,
      scheduledAt: addHours(1),
      durationMinutes: 30,
      type: 'follow-up',
      status: 'checked-in',
      reason: 'Quarterly A1C & Blood Pressure Review',
      room: 'Suite 204',
      notes: 'Fasting labs completed this morning.',
      createdBy: staffMember._id,
    },
    {
      patient: patients[1]._id,
      doctor: drChen._id,
      scheduledAt: addHours(2),
      durationMinutes: 45,
      type: 'emergency',
      status: 'in-progress',
      reason: 'Intermittent palpitations & elevated BP',
      room: 'Cardio Bay 2',
      notes: '12-lead ECG ordered on arrival.',
      createdBy: staffMember._id,
    },
    {
      patient: patients[2]._id,
      doctor: drVance._id,
      scheduledAt: addHours(4),
      durationMinutes: 30,
      type: 'telehealth',
      status: 'scheduled',
      reason: 'Seasonal asthma inhaler refill & action plan',
      room: 'Virtual Room A',
      createdBy: staffMember._id,
    },
    {
      patient: patients[3]._id,
      doctor: drChen._id,
      scheduledAt: addHours(-20),
      durationMinutes: 45,
      type: 'consultation',
      status: 'completed',
      reason: 'Post-stent lipid panel and stress test clearance',
      room: 'Suite 301',
      createdBy: drChen._id,
    },
  ]);

  const notes = await ClinicalNote.create([
    {
      patient: patients[0]._id,
      doctor: drVance._id,
      appointment: appointments[0]._id,
      visitDate: addHours(-72),
      chiefComplaint: 'Routine diabetes and hypertension management',
      vitals: {
        bpSystolic: 134,
        bpDiastolic: 84,
        heartRate: 76,
        temperatureF: 98.4,
        respiratoryRate: 16,
        oxygenSaturation: 99,
        weightKg: 68.5,
      },
      soap: {
        subjective: 'Patient reports good adherence to metformin and lisinopril. Occasional morning headaches resolved with hydration.',
        objective: 'Alert, oriented x3. Heart regular rate and rhythm, lungs clear bilaterally. No peripheral edema.',
        assessment: 'Essential hypertension (controlled); Type 2 diabetes mellitus without complications.',
        plan: 'Continue current medication regimen. Repeat HbA1c and basic metabolic panel in 3 months. Low-sodium diet reinforced.',
      },
      diagnoses: [
        { code: 'I10', description: 'Essential (primary) hypertension' },
        { code: 'E11.9', description: 'Type 2 diabetes mellitus without complications' },
      ],
      labOrders: [
        { testName: 'Hemoglobin A1c', status: 'completed', result: '6.8%' },
        { testName: 'Comprehensive Metabolic Panel', status: 'completed', result: 'Within normal limits' },
      ],
    },
    {
      patient: patients[1]._id,
      doctor: drChen._id,
      appointment: appointments[1]._id,
      visitDate: now,
      chiefComplaint: 'Episodic palpitations and mild dyspnea on exertion',
      vitals: {
        bpSystolic: 156,
        bpDiastolic: 94,
        heartRate: 108,
        temperatureF: 98.7,
        respiratoryRate: 20,
        oxygenSaturation: 96,
        weightKg: 84.2,
      },
      soap: {
        subjective: 'Patient noticed fluttering sensation in chest over the past 24 hours. Denies syncope or chest pain.',
        objective: 'Irregularly irregular pulse at 108 bpm. Mild bibasilar crackles. ECG shows atrial fibrillation with rapid ventricular response.',
        assessment: 'Paroxysmal atrial fibrillation with RVR; uncontrolled hypertension.',
        plan: 'Adjust beta-blocker dosing, verify anticoagulation adherence, obtain troponin and echocardiogram.',
      },
      diagnoses: [
        { code: 'I48.0', description: 'Paroxysmal atrial fibrillation' },
        { code: 'I10', description: 'Essential hypertension' },
      ],
      labOrders: [
        { testName: 'High-Sensitivity Troponin I', status: 'in-progress', result: 'Pending' },
        { testName: '12-Lead ECG', status: 'completed', result: 'AFib with RVR ~108 bpm' },
      ],
    },
  ]);

  await Prescription.create([
    {
      patient: patients[0]._id,
      doctor: drVance._id,
      clinicalNote: notes[0]._id,
      diagnosis: 'Essential hypertension; Type 2 diabetes mellitus',
      notes: 'Continue morning antihypertensive and glycemic regimen.',
      refills: 3,
      status: 'active',
      items: [
        {
          category: 'Tablet',
          medicationName: 'Lisinopril',
          dosage: '10 mg',
          frequency: 'Once daily',
          route: 'Oral',
          durationDays: 90,
          quantity: 90,
          instructions: 'Take in the morning with water. Monitor blood pressure weekly.',
        },
        {
          category: 'Tablet',
          medicationName: 'Metformin ER',
          dosage: '500 mg',
          frequency: 'Twice daily with meals',
          route: 'Oral',
          durationDays: 90,
          quantity: 180,
          instructions: 'Take with breakfast and dinner to minimize GI upset.',
        },
      ],
    },
    {
      patient: patients[1]._id,
      doctor: drChen._id,
      clinicalNote: notes[1]._id,
      diagnosis: 'Paroxysmal atrial fibrillation with RVR',
      notes: 'Acute rate control and anticoagulation protocol.',
      refills: 2,
      status: 'active',
      items: [
        {
          category: 'Injection',
          medicationName: 'Metoprolol Tartrate',
          dosage: '5 mg',
          frequency: 'Every 6 hours PRN HR > 100',
          route: 'IV',
          durationDays: 2,
          quantity: 4,
          instructions: 'Slow IV push over 2 minutes with telemetry monitoring.',
        },
        {
          category: 'Tablet',
          medicationName: 'Apixaban (Eliquis)',
          dosage: '5 mg',
          frequency: 'Twice daily',
          route: 'Oral',
          durationDays: 30,
          quantity: 60,
          instructions: 'Do not skip doses. Report any unusual bruising or bleeding.',
        },
      ],
    },
    {
      patient: patients[2]._id,
      doctor: drVance._id,
      diagnosis: 'Mild intermittent asthma',
      refills: 2,
      status: 'active',
      items: [
        {
          category: 'Inhaler',
          medicationName: 'Albuterol HFA Inhaler',
          dosage: '90 mcg/actuation',
          frequency: '2 puffs every 4-6 hours as needed',
          route: 'Inhaled',
          durationDays: 30,
          quantity: 1,
          instructions: 'Use for shortness of breath or wheezing.',
        },
      ],
    },
  ]);

  return { seeded: true, message: 'Initial admin and hospital EHR data seeded successfully.' };
}

module.exports = { ensureInitialAdmin, seedIfEmpty };
