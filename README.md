# CareLink EHR

## 1. Project Name and Description

**CareLink EHR — Hospital & Electronic Health Records System**

CareLink EHR is a full-stack Hospital Management and Electronic Health Records (EHR) web application designed for controlled clinical access across hospital teams and patients. It provides role-governed account provisioning, patient chart management, appointment scheduling, structured SOAP encounter notes with vital signs, and multi-item category-based prescriptions.

---

## 2. Features and Functionality

### Controlled Account Provisioning & Role-Based Access Control (RBAC)
- **No Public Registration**: Public signup pages and registration APIs are disabled to protect clinical data integrity.
- **Four Distinct Roles**:
  - **Admin** (`/admin`, `/admin/users`): Provisions, edits, activates, and deactivates **Staff** and **Doctor** accounts; views hospital-wide census and schedules. Backend authorization blocks creation or promotion of `admin` accounts via API to prevent privilege escalation.
  - **Staff** (`/staff`): Registers **Patient** EHR records and patient portal accounts (`role: 'patient'`), updates patient administrative details (contact info, address, insurance, emergency contacts, assigned physician), and manages appointment check-ins.
  - **Doctor** (`/doctor`): Manages clinical care, views priority patient watchlists, authors SOAP encounter notes with vital signs and diagnoses, and issues multi-item prescriptions. Cannot create user accounts.
  - **Patient** (`/patient`): Views their own health record, demographics, allergies, upcoming appointments, visit summaries/vitals, and prescriptions in a strictly scoped portal. Cannot access other patients' records or create accounts.
- **Initial Admin Seeding**: The initial Administrator account is provisioned securely via the database seed script using environment variables.

### Clinical & Administrative Modules
- **Patient Directory & Electronic Charts**: Auto-generated Medical Record Numbers (`MRN`), demographics, blood group, allergy alerts, chronic conditions, insurance details, and portal login status.
- **Appointments & Queue Workflow**: Book consultations, follow-ups, lab reviews, telehealth, and emergency visits with status transitions (`scheduled` → `checked-in` → `in-progress` → `completed` / `cancelled`).
- **Clinical SOAP Notes & Vitals**: Document Subjective, Objective, Assessment, and Plan sections alongside blood pressure, heart rate, temperature, SpO2, weight, ICD-10 diagnosis codes, and lab orders.
- **Multi-Item Category-Based Prescriptions**: Doctors can prescribe multiple medications in a single prescription organized by category (`Tablet`, `Injection`, `Capsule`, `Syrup`, `Inhaler`, `Topical`, `Drops`, `IV Fluid`, `Other`), complete with default routes, quick-select medication presets, dosage, frequency, duration, quantity, allergy warnings, and category filtering.

---

## 3. Technologies Used

- **Frontend**: React 19 (Create React App / `react-scripts`, without Vite), React Router v6, Bootstrap 5, Lucide React, Custom CSS
- **Backend**: Node.js, Express.js, Mongoose
- **Database**: MongoDB (Local MongoDB Server or MongoDB Atlas)
- **Authentication & Security**: JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `dotenv`
- **Testing**: Node.js built-in test runner (`node --test`), Jest, React Testing Library

---

## 4. Application Architecture

CareLink follows a decoupled client-server REST architecture:

```text
carelink/
├── backend/
│   ├── src/
│   │   ├── config/db.js                # MongoDB connection setup
│   │   ├── middleware/auth.js          # JWT verification & role authorization guards
│   │   ├── models/                     # Mongoose schemas (User, Patient, Appointment, ClinicalNote, Prescription)
│   │   ├── routes/                     # Express REST endpoints (/api/auth, /users, /patients, /appointments, /notes, /prescriptions, /dashboard)
│   │   ├── seedData.js                 # Idempotent initial admin & sample EHR data seeder
│   │   ├── seed.js                     # Standalone seed CLI entry
│   │   └── server.js                   # Express app bootstrap & error handling
│   ├── tests/rbac.test.js              # Backend RBAC & prescription integration tests
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── screenshots/                    # Application UI screenshots
│   ├── src/
│   │   ├── api/client.js               # Fetch API wrapper with Bearer token handling
│   │   ├── components/                 # Layout, StatusBadge, ModalShell, ConfirmDialog, FeedbackStates, PrescriptionFormModal, PrescriptionItemsList
│   │   ├── context/AuthContext.js      # Auth session state & role dashboard redirect helper
│   │   ├── pages/                      # LoginPage, Admin/Staff/Doctor/Patient dashboards, PatientsPage, PatientChartPage, AppointmentsPage, ClinicalNotesPage, PrescriptionsPage
│   │   ├── App.js                      # RoleRoute guards and client routing
│   │   └── index.js                    # Bootstrap 5 & app entry
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

### Request & Authorization Flow
1. Users sign in via `POST /api/auth/login`; the server validates credentials and `isActive` status, then returns a signed JWT and user profile.
2. The React frontend stores the token and redirects the user to their role-specific dashboard (`/admin`, `/staff`, `/doctor`, or `/patient`), enforced by `RoleRoute`.
3. Protected API requests pass through `protect` (verifies JWT and active account status) and `authorize(...roles)` middleware before executing database operations in MongoDB.

---

## 5. Setup and Installation Instructions

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (local MongoDB Server or a MongoDB Atlas connection string)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd carelink
```

### 2. Configure Backend
```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/student-slo
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
ADMIN_NAME=System Administrator
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=replace_with_secure_admin_password
```

### 3. Configure Frontend
```bash
cd ../frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:
```env
REACT_APP_API_URL=http://localhost:5000/api
PORT=3000
```

---

## 6. Instructions to Run the Application

### 1. Ensure MongoDB is Running
If using a local MongoDB service on Windows (run PowerShell as Administrator):
```powershell
Start-Service MongoDB
```
*(Or set `MONGODB_URI` in `backend/.env` to your active MongoDB Atlas connection string.)*

### 2. Seed the Database (Optional — Auto-Seeds on First Server Start)
```bash
cd backend
npm run seed
```

### 3. Start the Backend Server
```bash
cd backend
npm run dev
```
The API will be available at `http://localhost:5000` (`GET /api/health` for status check).

### 4. Start the Frontend Application
In a separate terminal:
```bash
cd frontend
npm start
```
Open `http://localhost:3000` in your browser.

### Default Seeded Accounts (for Testing)
| Role | Email | Password | Dashboard Route |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@gmail.com` *(or `ADMIN_EMAIL` in `.env`)* | Value of `ADMIN_PASSWORD` in `.env` | `/admin` |
| **Staff** | `staff@gmail.com` | `Password123!` | `/staff` |
| **Doctor** | `doctor@gmail.com` | `Password123!` | `/doctor` |
| **Patient** | `patient@gmail.com` | `Password123!` | `/patient` |

### Running Tests

#### Backend Integration Tests
Requires MongoDB running locally on `127.0.0.1:27018` (or set `TEST_MONGODB_URI`):
```bash
cd backend
npm test
```

#### Frontend Unit Tests & Production Build
```bash
cd frontend
npm test -- --watchAll=false
npm run build
```

---

## 7. Screenshots and Demonstration

### Sign-In Portal
![CareLink Sign-In Portal](frontend/screenshots/sigin.png)

### Admin Dashboard
![Admin Dashboard](frontend/screenshots/admin%20page.png)

### Staff & Doctor Accounts Management
![Staff and Doctor Accounts Management](frontend/screenshots/accounts%20page.png)

### Staff Operations Dashboard
![Staff Operations Dashboard](frontend/screenshots/staff%20page.png)

### Doctor Workspace
![Doctor Workspace](frontend/screenshots/doctor%20page.png)

### Clinical Notes & Vitals
![Clinical Notes and Vitals](frontend/screenshots/clinical%20notes%20page.png)

### Patient Health Record Portal
![Patient Health Record Portal](frontend/screenshots/patient%20page.png)

### Patient Health Record — Appointments & Medications
![Patient Appointments and Medications](frontend/screenshots/health%20record%20page.png)

---

## 8. AI Development Experience – Code0

During the development of CareLink, I used the Code0 VS Code extension as an AI-assisted development tool to support feature implementation, UI development, debugging and code optimization. It helped me reduce development time, understand implementation approaches and identify potential issues.

I independently reviewed the generated suggestions, modified the code according to the project requirements and verified the functionality. Code0 was used as a development assistant while maintaining my own understanding of the application architecture, business logic and technical decisions.

---

## 9. Specific Tasks Where Code0 Was Used

**1. Authentication and Role-Based Access Control**

Used Code0 to assist in implementing authentication and role-based authorization for Admin, Staff, Doctor and Patient. It helped refine the controlled account creation workflow and protected routes. I independently reviewed the permission logic and verified that users could access only their authorized functionalities.

**2. UI Development and Responsive Design**

Used Code0 to improve React components, Bootstrap layouts, navigation, forms and role-based dashboards. It assisted in creating a professional and responsive healthcare interface. I reviewed the design suggestions, customized the styling and verified usability across different screen sizes.

**3. Debugging and Code Refactoring**

Used Code0 to identify dependency-related issues, troubleshoot application errors and improve code structure. It provided suggestions for resolving errors, removing redundant code and improving maintainability. I independently analyzed the suggested solutions and tested the affected functionality before accepting the changes.


