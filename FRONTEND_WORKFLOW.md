# CareNexus - Frontend Implementation Workflow

This document outlines a structured, phase-by-phase workflow for frontend engineers to build the CareNexus React application from scratch based on the `FRONTEND_GUIDE.md`. Following this sequence ensures that dependencies are resolved logically (e.g., Auth is built before Dashboards).

---

## Phase 1: Project Initialization & Architecture Setup
**Goal:** Establish the foundation of the project so the team can work efficiently without setup blockers.

1. **Initialize Project:**
   - Run `npx create-vite@latest carenexus-frontend --template react-ts` (or standard React).
   - Clean up boilerplate code.
2. **Install Core Dependencies:**
   - `react-router-dom` (Routing)
   - `axios` (API Calls)
   - `zustand` or `@reduxjs/toolkit` (State Management)
   - `react-hook-form`, `zod` (Forms & Validation)
   - `lucide-react` or `@mui/icons-material` (Icons)
3. **Configure TailwindCSS & UI Library:**
   - Install and initialize TailwindCSS.
   - Set up the global `index.css` with the hospital color palette (primary blues, distinct status colors).
   - (Optional but Recommended) Initialize Shadcn UI for fast component building (`npx shadcn-ui@latest init`).
4. **Establish Folder Structure:**
   ```text
   src/
   ├── assets/       # Images, global styles
   ├── components/   # Reusable UI components (Buttons, Inputs, Cards, Modals)
   ├── layouts/      # Protected layout wrappers (PatientLayout, DoctorLayout, etc.)
   ├── pages/        # Route components (Login, PatientDashboard, etc.)
   ├── services/     # Axios API call functions (auth.service.js, patient.service.js)
   ├── store/        # Global state setup
   ├── utils/        # Helpers (date formatting, currency formatting)
   └── App.jsx       # Main router setup
   ```
5. **Setup Axios Interceptors:**
   - Create the `api.js` instance configured with the `http://localhost:8081/api/v1` base URL.
   - Implement the Request interceptor to attach `localStorage.getItem("jwt_token")` to headers.
   - Implement the Response interceptor to catch `401` errors and force logout.

---

## Phase 2: Authentication & Core Routing
**Goal:** Allow users to log in, store their session, and be routed to their respective dashboards securely.

1. **State Management Setup:**
   - Create an `authStore` to hold `{ user, role, token, isAuthenticated }`.
2. **Public Pages Development:**
   - Build a visually appealing **Landing Page** (optional) and **Login Page**.
   - Build the **Registration Page** with proper validation.
3. **API Integration:**
   - Connect the Login form to `POST /auth/login`. On success, save the JWT and update the `authStore`.
4. **Protected Routing:**
   - Create a `<ProtectedRoute allowedRoles={['ROLE_PATIENT']} />` wrapper component.
   - Setup basic placeholder pages for `PatientDashboard`, `DoctorDashboard`, and `AdminDashboard`.
   - Ensure the router redirects unauthorized users properly.

---

## Phase 3: Layouts & Global Components
**Goal:** Build the shell that houses the actual application features.

1. **Dashboard Layouts:**
   - Build a shared Sidebar/Navbar component that dynamically renders links based on the user's role.
     - *Patient Sidebar*: Profile, Book Appointment, My Appointments, Prescriptions, Billing.
     - *Doctor Sidebar*: Schedule, Patients, Create Prescription.
     - *Admin Sidebar*: User Management, Departments, Invoicing.
2. **Reusable UI Components:**
   - Build generic components that will be used everywhere: `DataTable`, `StatusBadge`, `Modal`, `PageHeader`, `Loader`, and `ToastNotification`.

---

## Phase 4: Patient Operations & Booking System
**Goal:** Implement the core functionality for patients.

1. **Profile Management:**
   - Build the Profile page fetching `GET /patient/get-patient-profile`.
2. **Booking Flow (Crucial):**
   - **Step 1:** Fetch and display departments (`GET /patient/get-all-departments`).
   - **Step 2:** When a department is selected, fetch doctors (`GET /patient/get-doctors-by-department/{id}`).
   - **Step 3:** Show a form/calendar to pick a date/time and submit `POST /patient/book-appointment`.
3. **Appointment Management:**
   - Build a table to display `GET /patient/get-patient-appointments`.
   - Add functionality to cancel/reschedule.

---

## Phase 5: Doctor Operations & Medical Records
**Goal:** Implement the interface for doctors to interact with patients.

1. **Doctor Dashboard & Schedule:**
   - Fetch doctor profile (`GET /doctor/get-doctor-profile`).
   - Display today's appointments (`GET /doctor/get-doctor-appointments`).
2. **Appointment Status Management:**
   - Add action buttons on the appointment table to update status (`POST /doctor/update-appointment-status/{id}`) (e.g., mark as "Completed").
3. **Prescriptions:**
   - Build a UI for the doctor to write a prescription (`POST /doctor/create-prescription`).
   - Allow patients to view these (`GET /patient/get-my-prescriptions`).

---

## Phase 6: Admin Controls & User Management
**Goal:** Give administrators tools to manage the hospital data.

1. **User Management:**
   - Build a comprehensive data table fetching `GET /admin/get-all-users`.
   - Add modals to update roles (`POST /admin/update-role`) or delete users.
2. **Department Management:**
   - Interfaces to Add/Edit/Delete departments.

---

## Phase 7: Billing, Insurance & Razorpay Integration
**Goal:** Monetize the platform and handle payments securely.

1. **Billing Generation (Admin/Staff):**
   - Create a form to calculate costs and generate a bill (`POST /payment/generate-bill`).
2. **Patient View & Insurance:**
   - Patient views pending bills (`GET /patient/get-my-bills`).
   - Interface to add insurance (`POST /insurance/add`).
3. **Razorpay Payment Flow:**
   - Implement the `react-razorpay` integration on the "Pay" button.
   - Hit `/patient/pay-bill/{billId}` -> Open Razorpay Widget -> Send verification to `/patient/verify-payment`.
   - Show a successful payment receipt component upon verification.

---

## Phase 8: Polish, Testing & Deployment
**Goal:** Ensure the app is production-ready, beautiful, and bug-free.

1. **UX Polish:**
   - Ensure every API call has a loading skeleton or spinner.
   - Double-check mobile responsiveness for tables and forms.
   - Add blank slate designs (e.g., "You have no upcoming appointments").
2. **QA Testing:**
   - Test JWT expiration (does the app gracefully log the user out?).
   - Test Role restrictions (can a Patient force-navigate to `/admin`?).
3. **Build:**
   - Run `npm run build` and ensure there are no TypeScript/Linter errors.
