# CareNexus — Hospital Management System
## Complete UI/UX Design Documentation
### (Code-Verified Edition — Analyst Draft)

> **Purpose of this document:** This is written for the UI/UX designer. It describes every screen, every form, every data field, every status, and every navigation flow exactly as they exist in the working codebase. Nothing here is a guess.

---

## 1. Project Identity

| Property | Value |
|---|---|
| **Application Name** | CareNexus |
| **Type** | Web Application — Hospital Management System |
| **Tech Stack** | Spring Boot (Backend) + React (Frontend with Redux + React Router) |
| **Payment Gateway** | Razorpay (INR currency) |
| **User Roles** | `PATIENT`, `DOCTOR`, `ADMIN` (+ `NONE` for new unassigned users) |

---

## 2. Authentication & Registration (Public Pages)

These two pages are accessible without login.

### 2.1 Registration Page — `/register`

A new user registers with a username and password only. Profile details come later.

**Form Fields:**

| Field | Input Type | Validation Rule |
|---|---|---|
| Username | Text | Must be **more than 5 characters** |
| Password | Password | 8–15 chars, must have at least 1 uppercase, 1 lowercase, 1 number |

**Behavior:**
- The "Register" button is **disabled** until all validations pass.
- On success, user is redirected to `/login`.
- All new users are automatically assigned the **PATIENT** role.
- Inline error messages appear below each field on validation failure.

---

### 2.2 Login Page — `/login`

**Form Fields:**

| Field | Input Type |
|---|---|
| Username | Text |
| Password | Password |

**Behavior:**
- On success, the system checks the user's role and redirects:
  - `ADMIN` → `/home/admin`
  - `DOCTOR` → `/home/doctor`
  - `PATIENT` → `/home/patient`
- JWT token is stored in `localStorage`.
- Error message is shown on failed login.

---

## 3. Patient Portal

### 3.1 Patient Dashboard — `/home/patient`

The main hub for patients. Contains quick-action buttons navigating to all patient features.

**Navigation Buttons on this page:**
- Complete Profile
- Request Role Change
- Departments (browse all hospital departments)
- View Appointments
- My Bills
- My Insurance
- Delete Profile

**Auto-Redirect Logic:** On page load, the system fetches the patient's profile. If `firstName`, `lastName`, or `phoneNumber` is `null`, the user is **automatically redirected** to `/update-patient-profile` to complete their profile first.

**Profile Summary Panel:** A read-only `ProfileDetails` component is displayed on the dashboard showing the patient's current saved data.

---

### 3.2 Complete / Update Patient Profile — `/update-patient-profile`

**Exact Form Fields (taken directly from source code):**

| Field Name | Input Type | Input Element | Notes |
|---|---|---|---|
| `firstName` | Text | `<input>` | Required to unlock dashboard |
| `lastName` | Text | `<input>` | Required to unlock dashboard |
| `phoneNumber` | Number | `<input type="number">` | Required to unlock dashboard |
| `address` | Text | `<input>` | — |
| `gender` | Dropdown | `<select>` | Options: Male, Female, Other |
| `dateOfBirth` | Date | `<input type="date">` | — |
| `bloodGroup` | Dropdown | `<select>` | Options: A+, A-, B+, B-, AB+, AB-, O+, O- |
| `allergies` | Text | `<input>` | — |
| `medicalHistory` | Text | `<input>` | — |
| `medications` | Text | `<input>` | — |
| `surgeries` | Text | `<input>` | — |
| `familyHistory` | Text | `<input>` | — |

**Action Button:** "Update Profile" — on success, redirects to `/home/patient`.

> **Designer Note:** The medical history fields (`allergies`, `medicalHistory`, `medications`, `surgeries`, `familyHistory`) are currently plain text inputs. Consider making these `<textarea>` elements for better UX, as they can contain long descriptive text.

---

### 3.3 Patient Appointments — `/patient/appointments`

A **data table** listing all of the patient's appointments.

**Table Columns:**

| Column | Data |
|---|---|
| Doctor | Doctor's name |
| Date | Appointment date |
| Time | Formatted time slot (e.g., "9:00 AM - 10:00 AM") |
| Reason | Reason for visit |
| Status | Status badge (see below) |
| View | Button → `/patient/view-appointment/:id` |
| View Prescription | Button (conditionally shown) → `/patient/view-prescription/:prescriptionId` |
| Pay Bills | Button (conditionally shown) → `/patient/pay-bills/:id` |

**Appointment Status Badges (exact enum values from backend):**

| Status Value | Color Guidance | Meaning |
|---|---|---|
| `Scheduled` | 🟢 Green | Upcoming, confirmed |
| `Cancelled` | ⚫ Gray | Appointment cancelled |
| `Pending_Payment` | 🟡 Yellow/Orange | Consultation done, bill awaiting payment |
| `Completed` | 🔵 Blue/Teal | Fully paid and closed |

**Conditional Button Logic:**
- "View Prescription" → Hidden if status is `Scheduled` or `Cancelled`
- "Pay Bills" → Only shown if status is `Pending_Payment`; shows "Paid" if `Completed`

---

### 3.4 Book Appointment — `/book-appointment/:doctorId`

This page is reached by navigating to a department, selecting a doctor, and clicking "Book Appointment".

**Form Fields:**

| Field | Input Type | Notes |
|---|---|---|
| Doctor ID | Text (read-only, disabled) | Pre-filled from URL param |
| Appointment Date | Date picker | Required |
| Time Slot | Dropdown `<select>` | Required |
| Reason for Visit | Text | Required, e.g. "Fever and headache" |

**Time Slot Dropdown Options (exact values from code):**
- 9:00 AM – 10:00 AM
- 10:00 AM – 11:00 AM
- 11:00 AM – 12:00 PM
- 12:00 PM – 1:00 PM
- 1:00 PM – 2:00 PM
- 2:00 PM – 3:00 PM
- 3:00 PM – 4:00 PM
- 4:00 PM – 5:00 PM
- 5:00 PM – 6:00 PM

**Action:** "Book Appointment" button. On success, shows a green success message and redirects to `/departments` after 2 seconds.

---

### 3.5 Reschedule Appointment — `/patient/reschedule-appointment/:id`

Allows the patient to change the date and time slot of a **Scheduled** appointment. Same form layout as booking but pre-filled with existing data.

---

### 3.6 View Single Appointment — `/patient/view-appointment/:id`

A read-only detail view of a single appointment. No form. Shows all appointment data.

---

### 3.7 View Prescription (Patient) — `/patient/view-prescription/:prescriptionId`

A read-only view. No form. Displays prescription data written by the doctor.

**Fields Displayed:**
- Diagnosis
- Instructions
- Medications (plain text)

---

### 3.8 My Bills — `/patient/my-bills`

A full billing overview with **filter capability**.

**Filter Dropdown Options:**

| Value | Label |
|---|---|
| `ALL` | All |
| `PENDING` | Pending |
| `PAID` | Paid (Online) |
| `PAID_BY_CASH` | Paid (Cash) |
| `PAYMENT_INSURANCE` | Paid (Insurance) |
| `OVERDUE` | Overdue |

**Table Columns:** Bill ID, Appointment ID, Amount (₹), Status Badge, Action

**Bill Status Badges (exact enum values):**

| Status Value | Color |
|---|---|
| `PENDING` | 🟡 Yellow/Orange |
| `OVERDUE` | 🟡 Yellow/Orange |
| `PAID` | 🟢 Green |
| `PAID_BY_CASH` | 🟢 Green |
| `PAYMENT_INSURANCE` | 🟢 Green |
| `PAYMENT_INITIATED` | (in-progress — show as neutral/blue) |

**Action Buttons (shown only for `PENDING` or `OVERDUE` bills):**
1. **"Pay Online"** → Navigates to `/patient/pay-bill/:billId` (Razorpay flow)
2. **"Use Insurance"** → Directly triggers insurance deduction (requires an ACTIVE insurance policy)

If the bill is already paid → Shows "Settled" text, no button.

---

### 3.9 Pay Bill (Razorpay) — `/patient/pay-bill/:billId`

A **minimal, focused payment page**.

**Design:** Single centered card with:
- Heading: "Pay Bill #[billId]"
- Short instruction text
- One prominent "Pay with Razorpay" button
- Button disables and shows "Processing..." during the API call.

**Flow:**
1. Button clicked → Razorpay SDK loads → Backend creates a Razorpay order
2. Razorpay modal opens (payment gateway handles UI)
3. On success → Backend verifies signature → Alert "Payment Successful" → Redirect to `/patient/my-bills`

---

### 3.10 My Insurance — `/patient/insurance`

A dual-mode page: it shows either a **read-only view** or an **edit form**, depending on whether insurance exists.

**Insurance Form Fields (when adding or editing):**

| Field | Input Type | Notes |
|---|---|---|
| Provider Name | Text | e.g., "Blue Cross" |
| Policy Number | Text | — |
| Total Coverage Amount (INR) | Number | Amount in Rupees |
| Start Date | Date picker | — |
| End Date | Date picker | — |

> **Note:** Status is always forced to `PENDING` when the patient saves. The Admin must change it to `ACTIVE`.

**Read-Only View Fields:**
- Provider
- Policy Number
- **Status** (color-coded badge)
- Coverage Limit (₹)
- Amount Claimed So Far (₹)
- Available Balance (₹ = Coverage - Claimed) — shown in **green**
- Valid From / To dates

**Insurance Status Badges:**

| Status Value | Color |
|---|---|
| `ACTIVE` | 🟢 Green |
| `PENDING` | 🟡 Orange |
| `REJECTED` | 🔴 Red |
| `INACTIVE` | ⚫ Gray |

**Action Buttons on Read-Only View:**
- "Edit Details" (blue)
- "Delete" (red)

---

### 3.11 Role Request Form — `/patient/request-role`

Allows a patient to apply for the Doctor role.

**Form Fields:**

| Field | Input Type | Options |
|---|---|---|
| Requested Role | Dropdown | Doctor, Patient |
| Reason / Message | Textarea (4 rows) | Free text explanation |

Below the form, a **table shows all previous requests** the user has made:
- ID, Requested Role, Status, Message, Date Submitted

**Role Request Status Values:** `PENDING`, `APPROVED`, `REJECTED`

---

## 4. Doctor Portal

### 4.1 Doctor Dashboard — `/home/doctor`

**Auto-Redirect Logic:** On load, fetches the doctor profile. If `name`, `specialization`, `qualification`, or `consultationFee` is `null`, redirects to `/update-doctor-profile`.

**Profile Data Displayed on Dashboard:**
- Name
- Email
- Specialization
- Experience (displayed from profile, though not a saved field — it's shown as-is from API)
- Qualification
- Departments (listed as a comma-separated string)
- Consultation Fee

**Navigation Buttons:**
- Delete Profile
- Update Profile → `/update-doctor-profile`
- View Appointments → `/doctor/appointments`
- My Salary → `/doctor/salary`

---

### 4.2 Update Doctor Profile — `/update-doctor-profile`

**Exact Form Fields:**

| Field Name | Input Type | Notes |
|---|---|---|
| `name` | Text | Doctor's full name |
| `specialization` | Text | e.g., "Cardiologist" |
| `qualification` | Text | e.g., "MBBS, MD" |
| `consultationFee` | Text | Number value entered as text |
| Departments | Text (read-only) | Pre-filled from Redux state; comma-separated list |

**Action Button:** "Update Profile" → on success, redirects to `/home/doctor`.

---

### 4.3 My Appointments — `/doctor/appointments`

A **data table** of all appointments assigned to the logged-in doctor.

**Table Columns:** ID (#), Date, Time Slot, Reason, Status, Patient Actions

**Patient Actions (3 buttons per row):**
1. **"View Patient"** — Opens a **PatientModal** overlay showing patient's medical history
2. **"Update Status"** — Navigates to `/doctor/update-appointment/:id` to change appointment status
3. **"Create Prescription"** or **"View Prescription"** — Conditionally shown based on whether a prescription already exists

---

### 4.4 Update Appointment Status — `/doctor/update-appointment/:id`

Allows the doctor to change the status of an appointment.

**Status Options the Doctor can set:**
- `Scheduled`
- `Cancelled`
- `Pending_Payment` (triggers automatic bill generation)
- `Completed`

> **Designer Note:** When a doctor sets status to `Pending_Payment`, the backend automatically creates a bill for the patient. This is a critical business action — the button/selection for this state should have a visual confirmation step (confirmation modal).

---

### 4.5 Create Prescription — `/doctor/create-prescription/:appointmentId`

**Form Fields (exact field names from source):**

| Field Name | Input Type | Notes |
|---|---|---|
| `diagnosis` | Text input | The medical diagnosis |
| `instructions` | Text input | Doctor's instructions to the patient |
| `medications` | Text input | List of medicines (free text) |

> **Designer Note:** These three fields contain potentially long text. The designer should use `<textarea>` elements for all three. Currently implemented as single-line `<input>` — this should be upgraded in the design.

**Action Button:** "Create Prescription" → on success, redirects to `/doctor/appointments`.

---

### 4.6 View / Update Prescription — `/doctor/view-prescription/:id` & `/doctor/update-prescription/:id`

View is read-only. Update shows the same 3 fields (diagnosis, instructions, medications) in editable form.

---

### 4.7 My Salary — `/doctor/salary`

A **read-only information card** (not a form). No input by the doctor.

**Data Displayed:**
- Amount (₹) — shown prominently in green
- Billing Cycle (startDate to endDate)
- Status Badge

**Salary Status Values:**

| Status | Color |
|---|---|
| `PENDING` | 🟠 Orange (`#fff3e0` bg, `#e65100` text) |
| `PAID` | 🟢 Green (`#e8f5e9` bg, `#2e7d32` text) |

- If a `transactionId` is present, it is also displayed (monospace font).
- If no salary record exists, a neutral card is shown: "No Salary Record Found — Contact administrator."

---

## 5. Admin Portal

### 5.1 Admin Dashboard — `/home/admin`

Shows admin's ID and username. Contains **navigation buttons** for all admin sections plus an embedded **UserList** component.

**Navigation Buttons (exact list):**
- Patient List → `/admin/patient-list`
- Doctor List → `/admin/doctor-list`
- Role Requests → `/admin/role-requests`
- Departments → `/departments`
- Insurance Verification → `/admin/insurance-requests`
- Doctor Salaries → `/admin/salaries`

> **Designer Note:** The current dashboard is a plain list of buttons. The designer should redesign this as a **card-based metric dashboard** with counts/stats and icon-driven navigation cards.

---

### 5.2 Patient List — `/admin/patient-list`

A data table of all registered patients. Columns include patient details fetched from the backend.

---

### 5.3 Doctor List — `/admin/doctor-list`

A data table of all registered doctors.

---

### 5.4 Role Requests — `/admin/role-requests`

**Toggle between two views** (via two buttons at the top):
- "Show Pending" (default)
- "Show All History"

**Table Columns:** ID, Username, Requested Role, Status, Message, Date, Actions

**Actions (only for `PENDING` status):**
- ✅ **"Approve"** button (green) — sets status to `APPROVED`
- ❌ **"Reject"** button (red) — sets status to `REJECTED`

If already processed → shows "Already Processed" text.

---

### 5.5 Department Management — `/departments` (Shared Route)

> This route is accessible to **all roles** (Admin, Doctor, Patient), but Edit/Delete/Add buttons are **only visible to Admins**.

**Table Columns:** ID, Name, Description, Head Doctor, Doctors (first 2 names + "+N more"), View, [Delete — Admin only], [Update — Admin only]

**Admin-only actions visible on this table:**
- Delete button per row
- Update button per row → `/admin/update-department/:id`
- "Add Department" button at the bottom

---

### 5.5a Add Department — `/admin/add-department`

**Form Fields:**

| Field | Input Type | Notes |
|---|---|---|
| Name | Text | Department name |
| Description | Text | Brief description |
| Head Doctor | Dropdown `<select>` | Populated from all doctors list; "No Head Doctor" is valid option |
| Doctor IDs | Multi-select `<select multiple>` | Select multiple doctors to assign |

---

### 5.5b Update Department — `/admin/update-department/:id`

Same form as Add Department, pre-filled with existing data.

---

### 5.5c Department Detail — `/department/details/:id`

A read-only detail view showing all department information including the full list of assigned doctors and the designated Head Doctor.

---

### 5.6 Insurance Verification — `/admin/insurance-requests`

A management table showing all patient insurance records, **sorted with `PENDING` first**.

**Table Columns:** Patient (name + email), Provider, Policy No., Coverage (₹), Status Badge, Actions

**Actions (conditional by status):**
- If `PENDING` → Shows **"Approve"** (green) and **"Reject"** (red) buttons
- If `ACTIVE` → Shows **"Revoke"** button (yellow/orange)
- If `REJECTED` or `INACTIVE` → No action buttons

---

### 5.7 Doctor Salaries — `/admin/salaries`

A master table of all doctors with their salary information.

**Table Columns:** Doctor ID, Name, Specialization, Amount (₹), Status Badge, Billing Cycle, Actions

**Salary Status Badges** — same as doctor view (`PENDING` = orange, `PAID` = green).

If no salary is set for a doctor, Amount shows "Not Set" in gray.

**Actions per row:**
- **"Set Salary" / "Update"** button → Opens the **SetSalaryModal**
- **"Pay"** button (green) → Only shown if salary status is `PENDING`; triggers a browser `confirm()` dialog before proceeding

---

### 5.7a Set Salary Modal (Overlay)

A centered modal overlay (with dark backdrop) for setting or updating a doctor's salary.

**Modal Title:** "Set Salary for Dr. [Name]"

**Form Fields:**

| Field | Input Type | Notes |
|---|---|---|
| Amount (₹) | Number | Min value: 0 |
| Start Date | Date picker | Billing cycle start |
| End Date | Date picker | Billing cycle end |

**Buttons:** "Save Salary" (blue, full width) + "Cancel" (gray)

---

## 6. Shared / Multi-Role Screens

| Screen | Route | Who Can Access |
|---|---|---|
| Department Home | `/departments` | Admin, Doctor, Patient |
| Department Detail | `/department/details/:id` | Admin, Doctor, Patient |
| Book Appointment | `/book-appointment/:doctorId` | Admin, Doctor, Patient |

---

## 7. Complete Route Map

### Public
| Route | Component |
|---|---|
| `/login` | Login Form |
| `/register` | Registration Form |
| `/logout` | Logout Page |

### Patient Only
| Route | Component |
|---|---|
| `/home/patient` | Patient Dashboard |
| `/update-patient-profile` | Edit Profile Form |
| `/patient/request-role` | Role Request Form |
| `/patient/appointments` | Appointments List |
| `/patient/view-appointment/:id` | Appointment Detail View |
| `/patient/reschedule-appointment/:id` | Reschedule Form |
| `/patient/view-prescription/:prescriptionId` | View Prescription |
| `/patient/pay-bills/:id` | Pay Bill (from appointment) |
| `/patient/my-bills` | All Bills List |
| `/patient/pay-bill/:billId` | Razorpay Payment Page |
| `/patient/insurance` | Insurance Management |

### Doctor Only
| Route | Component |
|---|---|
| `/home/doctor` | Doctor Dashboard |
| `/update-doctor-profile` | Edit Doctor Profile |
| `/doctor/appointments` | Appointments Dashboard |
| `/doctor/update-appointment/:id` | Update Appointment Status |
| `/doctor/create-prescription/:appointmentId` | Create Prescription Form |
| `/doctor/view-prescription/:prescriptionId` | View Prescription |
| `/doctor/update-prescription/:prescriptionId` | Edit Prescription |
| `/doctor/salary` | My Salary Card |

### Admin Only
| Route | Component |
|---|---|
| `/home/admin` | Admin Dashboard |
| `/admin/patient-list` | Patient Data Table |
| `/admin/doctor-list` | Doctor Data Table |
| `/admin/role-requests` | Role Requests Manager |
| `/admin/add-department` | Add Department Form |
| `/admin/update-department/:id` | Edit Department Form |
| `/admin/insurance-requests` | Insurance Verification Table |
| `/admin/salaries` | Doctor Salary Manager |

---

## 8. UI Component Design System

The designer must create a consistent set of reusable components for these patterns found throughout the app:

### 8.1 Status Badges (Pills)

All badges should be styled as rounded pills with background + text color combos:

| Status | Background | Text |
|---|---|---|
| `Scheduled` / `ACTIVE` / `PAID` | `#e8f5e9` | `#2e7d32` (dark green) |
| `PENDING` / `Pending_Payment` | `#fff3e0` | `#e65100` (orange) |
| `Cancelled` / `REJECTED` / `OVERDUE` | `#fdecea` | `#c62828` (red) |
| `INACTIVE` / `Completed` | `#f5f5f5` | `#616161` (gray) |
| `PAID_BY_CASH` / `PAYMENT_INSURANCE` | `#e8f5e9` | `#2e7d32` (dark green) |

### 8.2 Data Tables

Every table in the app must support:
- Header row with light gray background (`#f4f4f4` or `#f8f9fa`)
- Rows with `1px solid #ddd` bottom borders
- Action buttons aligned in a `flex` row per cell
- Empty state message ("No records found") when no data

### 8.3 Action Buttons (Color Convention)

| Action | Color |
|---|---|
| Primary / View / Pay Online | Blue (`#007bff`) |
| Approve / Create / Confirm | Green (`#28a745`) |
| Cancel / Reject / Delete | Red (`#dc3545`) |
| Update / Warn / Reschedule | Yellow/Orange (`#ffc107`) |
| Secondary / Back / Close | Gray (`#6c757d`) |
| View Patient / Info | Teal (`#17a2b8`) |

### 8.4 Modals

There is one confirmed modal in use: **SetSalaryModal**.

Design spec:
- Full-screen dark backdrop (`rgba(0,0,0,0.5)`)
- Centered white card: `width: 400px`, `border-radius: 8px`, `padding: 20px`
- Close (Cancel) button always present

The designer should create a **generic modal template** for the "Are you sure?" confirmation dialogs (currently using the browser's native `window.confirm()`).

### 8.5 Form Design Rules

- All labels are `bold` and appear **above** the input
- Inputs have `padding: 8px`, `border-radius: 4px`, `border: 1px solid #ccc`
- Error messages appear in **red** (`color: red`)
- Success messages appear in **green**
- Submit buttons are disabled with "Saving..." / "Loading..." text during API calls

---

## 9. Key Business Logic (For the Designer to Understand)

1. **New users register as PATIENT** by default. To become a Doctor, they submit a Role Request which an Admin approves.
2. **Profile Completion is mandatory.** Both Patient and Doctor dashboards redirect to their profile form if key fields are empty.
3. **Appointment → Bill lifecycle:** Doctor sets status to `Pending_Payment` → Bill is auto-created → Patient pays via Razorpay or Insurance → Status becomes `Completed`.
4. **Insurance must be ACTIVE to pay bills.** If a patient tries to use insurance that is `PENDING` or `REJECTED`, the backend will block it with an error.
5. **Insurance is one-per-patient.** There is no list of insurance policies — only one record per patient.
6. **Salary is one-per-doctor.** The admin sets it; the doctor can only view it.
