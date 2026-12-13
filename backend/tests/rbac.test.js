process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_carelink';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const app = require('../src/server');
const { seedIfEmpty } = require('../src/seedData');
const Patient = require('../src/models/Patient');

let server;
let baseUrl;

async function request(method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test.before(async () => {
  const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27018/carelink-rbac-test';
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  await seedIfEmpty();

  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

test('public registration endpoint is removed', async () => {
  const res = await request('POST', '/auth/register', {
    body: {
      name: 'Intruder',
      email: 'intruder@example.com',
      password: 'Password123!',
      role: 'admin',
    },
  });
  assert.equal(res.status, 404);
});

test('all four seeded roles can log in and receive role-scoped tokens', async () => {
  const adminLogin = await request('POST', '/auth/login', {
    body: { email: 'admin@carelink.org', password: 'AdminCareLink!2026' },
  });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.data.user.role, 'admin');

  const staffLogin = await request('POST', '/auth/login', {
    body: { email: 'sarah.jenkins@carelink.org', password: 'Password123!' },
  });
  assert.equal(staffLogin.status, 200);
  assert.equal(staffLogin.data.user.role, 'staff');

  const doctorLogin = await request('POST', '/auth/login', {
    body: { email: 'elena.vance@carelink.org', password: 'Password123!' },
  });
  assert.equal(doctorLogin.status, 200);
  assert.equal(doctorLogin.data.user.role, 'doctor');

  const patientLogin = await request('POST', '/auth/login', {
    body: { email: 'amelia.hart@example.com', password: 'Password123!' },
  });
  assert.equal(patientLogin.status, 200);
  assert.equal(patientLogin.data.user.role, 'patient');
});

test('only admin can create, view, update, deactivate, and reactivate staff/doctor accounts', async () => {
  const adminLogin = await request('POST', '/auth/login', {
    body: { email: 'admin@carelink.org', password: 'AdminCareLink!2026' },
  });
  const staffLogin = await request('POST', '/auth/login', {
    body: { email: 'sarah.jenkins@carelink.org', password: 'Password123!' },
  });
  const doctorLogin = await request('POST', '/auth/login', {
    body: { email: 'elena.vance@carelink.org', password: 'Password123!' },
  });

  const adminToken = adminLogin.data.token;
  const staffToken = staffLogin.data.token;
  const doctorToken = doctorLogin.data.token;

  const staffForbidden = await request('GET', '/users', { token: staffToken });
  assert.equal(staffForbidden.status, 403);

  const doctorForbidden = await request('POST', '/users', {
    token: doctorToken,
    body: {
      name: 'Unauthorized Doc',
      email: 'unauth.doc@carelink.org',
      password: 'Password123!',
      role: 'doctor',
    },
  });
  assert.equal(doctorForbidden.status, 403);

  const escalateCreate = await request('POST', '/users', {
    token: adminToken,
    body: {
      name: 'Second Admin',
      email: 'second.admin@carelink.org',
      password: 'Password123!',
      role: 'admin',
    },
  });
  assert.equal(escalateCreate.status, 403);

  const created = await request('POST', '/users', {
    token: adminToken,
    body: {
      name: 'Dr. Nina Kapoor',
      email: 'nina.kapoor@carelink.org',
      password: 'Password123!',
      role: 'doctor',
      specialty: 'Neurology',
      department: 'Neurosciences',
    },
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.role, 'doctor');

  const newId = created.data._id;

  const escalateUpdate = await request('PUT', `/users/${newId}`, {
    token: adminToken,
    body: { role: 'admin' },
  });
  assert.equal(escalateUpdate.status, 403);

  const updated = await request('PUT', `/users/${newId}`, {
    token: adminToken,
    body: { specialty: 'Clinical Neurology' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.specialty, 'Clinical Neurology');

  const deactivated = await request('PATCH', `/users/${newId}/status`, {
    token: adminToken,
    body: { isActive: false },
  });
  assert.equal(deactivated.status, 200);
  assert.equal(deactivated.data.isActive, false);

  const blockedLogin = await request('POST', '/auth/login', {
    body: { email: 'nina.kapoor@carelink.org', password: 'Password123!' },
  });
  assert.equal(blockedLogin.status, 403);

  const reactivated = await request('PATCH', `/users/${newId}/status`, {
    token: adminToken,
    body: { isActive: true },
  });
  assert.equal(reactivated.status, 200);

  const restoredLogin = await request('POST', '/auth/login', {
    body: { email: 'nina.kapoor@carelink.org', password: 'Password123!' },
  });
  assert.equal(restoredLogin.status, 200);
});

test('staff can create patient accounts and update administrative info; doctors and patients cannot', async () => {
  const staffLogin = await request('POST', '/auth/login', {
    body: { email: 'sarah.jenkins@carelink.org', password: 'Password123!' },
  });
  const doctorLogin = await request('POST', '/auth/login', {
    body: { email: 'elena.vance@carelink.org', password: 'Password123!' },
  });
  const patientLogin = await request('POST', '/auth/login', {
    body: { email: 'amelia.hart@example.com', password: 'Password123!' },
  });

  const staffToken = staffLogin.data.token;
  const doctorToken = doctorLogin.data.token;
  const patientToken = patientLogin.data.token;

  const doctorCreatePatient = await request('POST', '/patients', {
    token: doctorToken,
    body: {
      firstName: 'Test',
      lastName: 'Blocked',
      dateOfBirth: '1990-01-01',
      gender: 'Male',
      phone: '555-000-0000',
    },
  });
  assert.equal(doctorCreatePatient.status, 403);

  const patientCreatePatient = await request('POST', '/patients', {
    token: patientToken,
    body: {
      firstName: 'Test',
      lastName: 'Blocked',
      dateOfBirth: '1990-01-01',
      gender: 'Male',
      phone: '555-000-0000',
    },
  });
  assert.equal(patientCreatePatient.status, 403);

  const staffEscalate = await request('POST', '/patients', {
    token: staffToken,
    body: {
      role: 'doctor',
      firstName: 'Fake',
      lastName: 'Doctor',
      dateOfBirth: '1990-01-01',
      gender: 'Male',
      phone: '555-000-0001',
      email: 'fake.doc@example.com',
      createLoginAccount: true,
      accountPassword: 'Password123!',
    },
  });
  assert.equal(staffEscalate.status, 403);

  const createdPatient = await request('POST', '/patients', {
    token: staffToken,
    body: {
      firstName: 'Lucas',
      lastName: 'Miller',
      dateOfBirth: '1991-06-15',
      gender: 'Male',
      bloodGroup: 'O+',
      phone: '(555) 890-1234',
      email: 'lucas.miller@example.com',
      createLoginAccount: true,
      accountPassword: 'Password123!',
      address: '100 Main St',
    },
  });
  assert.equal(createdPatient.status, 201);
  assert.equal(createdPatient.data.userAccount.role, 'patient');

  const updatedAdminInfo = await request('PUT', `/patients/${createdPatient.data._id}`, {
    token: staffToken,
    body: { address: '200 Congress Ave', phone: '(555) 890-9999' },
  });
  assert.equal(updatedAdminInfo.status, 200);
  assert.equal(updatedAdminInfo.data.address, '200 Congress Ave');

  const newPatientLogin = await request('POST', '/auth/login', {
    body: { email: 'lucas.miller@example.com', password: 'Password123!' },
  });
  assert.equal(newPatientLogin.status, 200);
  assert.equal(newPatientLogin.data.user.role, 'patient');
});

test('patient portal strictly scopes access and blocks clinical/admin actions', async () => {
  const patientLogin = await request('POST', '/auth/login', {
    body: { email: 'amelia.hart@example.com', password: 'Password123!' },
  });
  const patientToken = patientLogin.data.token;

  const listPatients = await request('GET', '/patients', { token: patientToken });
  assert.equal(listPatients.status, 403);

  const otherPatient = await Patient.findOne({ mrn: 'MRN-100422' });
  const accessOther = await request('GET', `/patients/${otherPatient._id}`, { token: patientToken });
  assert.equal(accessOther.status, 403);

  const ownChart = await request('GET', '/patients/me', { token: patientToken });
  assert.equal(ownChart.status, 200);
  assert.equal(ownChart.data.patient.mrn, 'MRN-100421');

  const writeNote = await request('POST', '/notes', {
    token: patientToken,
    body: { patient: ownChart.data.patient._id, chiefComplaint: 'Self note' },
  });
  assert.equal(writeNote.status, 403);
});

test('doctor can prescribe multiple tablets and injections by category', async () => {
  const doctorLogin = await request('POST', '/auth/login', {
    body: { email: 'elena.vance@carelink.org', password: 'Password123!' },
  });
  const staffLogin = await request('POST', '/auth/login', {
    body: { email: 'sarah.jenkins@carelink.org', password: 'Password123!' },
  });
  const patientLogin = await request('POST', '/auth/login', {
    body: { email: 'amelia.hart@example.com', password: 'Password123!' },
  });

  const doctorToken = doctorLogin.data.token;
  const staffToken = staffLogin.data.token;
  const patientToken = patientLogin.data.token;

  const patient = await Patient.findOne({ mrn: 'MRN-100421' });

  const staffAttempt = await request('POST', '/prescriptions', {
    token: staffToken,
    body: {
      patient: patient._id,
      items: [
        {
          category: 'Tablet',
          medicationName: 'Paracetamol',
          dosage: '500 mg',
          frequency: '1-0-1',
          route: 'Oral',
          durationDays: 5,
          quantity: 10,
        },
      ],
    },
  });
  assert.equal(staffAttempt.status, 403);

  const created = await request('POST', '/prescriptions', {
    token: doctorToken,
    body: {
      patient: patient._id,
      diagnosis: 'Acute febrile infection',
      refills: 1,
      items: [
        {
          category: 'Tablet',
          medicationName: 'Paracetamol',
          dosage: '500 mg',
          frequency: '1-0-1',
          route: 'Oral',
          durationDays: 5,
          quantity: 10,
          instructions: 'After meals',
        },
        {
          category: 'Tablet',
          medicationName: 'Amoxicillin',
          dosage: '500 mg',
          frequency: '1-1-1',
          route: 'Oral',
          durationDays: 7,
          quantity: 21,
        },
        {
          category: 'Injection',
          medicationName: 'Ceftriaxone',
          dosage: '1 g',
          frequency: 'Every 12 hours',
          route: 'IV',
          durationDays: 3,
          quantity: 6,
          instructions: 'Slow IV infusion',
        },
      ],
    },
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.items.length, 3);
  assert.equal(created.data.items[0].category, 'Tablet');
  assert.equal(created.data.items[2].category, 'Injection');

  const injectionFiltered = await request('GET', '/prescriptions?category=Injection', {
    token: doctorToken,
  });
  assert.equal(injectionFiltered.status, 200);
  assert.ok(
    injectionFiltered.data.some((rx) => rx._id === created.data._id)
  );

  const patientRead = await request('GET', '/prescriptions', { token: patientToken });
  assert.equal(patientRead.status, 200);
  assert.ok(patientRead.data.some((rx) => rx._id === created.data._id));
});
