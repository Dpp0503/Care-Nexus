# CareNexus - Frontend Development Guide

Welcome to the **CareNexus** frontend development documentation. This guide provides all the necessary architectural decisions, workflows, API endpoint details, and integration steps required to build a robust, scalable, and beautiful React frontend for the CareNexus Hospital Management System.

## 1. Project Ideation & Vision

**CareNexus** is designed to modernize hospital administration by providing a unified digital interface for patients, doctors, and administrative staff. 

### Core Objectives:
- **Patient Empowerment**: Allow patients to easily book appointments, access prescriptions, view medical bills, and manage insurance seamlessly.
- **Doctor Efficiency**: Provide doctors with a streamlined dashboard to manage their daily schedule, update appointment statuses, and issue digital prescriptions.
- **Administrative Control**: Give hospital administrators and staff top-level oversight over user management, departments, and financial tracking.

### Design Aesthetics & UX:
- **Premium Feel**: Use a clean, modern design system (e.g., TailwindCSS with Shadcn UI or Material UI) leveraging a professional color palette (soft blues, crisp whites, and distinct state colors like green for success, red for errors).
- **Responsiveness**: The dashboard must be fully responsive, working flawlessly on desktop, tablets, and mobile devices.
- **Dynamic Interactions**: Utilize micro-animations, skeleton loaders during API calls, and toast notifications to make the app feel alive and responsive.

---

## 2. Recommended Tech Stack

To ensure maintainability and performance, the following tech stack is highly recommended:
- **Framework**: React.js (Vite or Next.js recommended for fast builds).
- **Routing**: `react-router-dom` v6+ for declarative routing.
- **State Management**: `Zustand` or `Redux Toolkit` (RTK) for global state (especially user session and roles), and `React Query` (@tanstack/react-query) for server state management and caching.
- **Styling**: `TailwindCSS` for utility-first styling. Optionally, `Shadcn UI` for accessible pre-built components.
- **Form Handling & Validation**: `React Hook Form` paired with `Zod` or `Yup` for schema validation.
- **HTTP Client**: `Axios` configured with interceptors for automatic JWT injection.
- **Payments**: `react-razorpay` or native Razorpay script injection for payment handling.

---

## 3. Role-Based Workflows & Routing

The application relies heavily on **Role-Based Access Control (RBAC)**. After a successful login, the user's role dictates the accessible routes.

### Role Definitions
1. **Patient (`ROLE_PATIENT`)**: Can manage their profile, book/view/cancel appointments, view prescriptions, and pay bills.
2. **Doctor (`ROLE_DOCTOR`)**: Can view their schedule, update appointment statuses, and create/update prescriptions for assigned patients.
3. **Admin (`ROLE_ADMIN`)**: Has full access to manage users, roles, departments, and system-wide configurations.

**Implementation Tip**: 
You must implement a **Protected Route** component that checks the user's authentication status and role before rendering a page. Unauthenticated users should be redirected to the `/login` page. Unauthorized users (wrong role) should be redirected to a `403 Forbidden` or a generic dashboard.

---

## 4. API Integration Details

The Spring Boot backend runs on **port 8081** with a base context path of `/api/v1`.
**Base URL**: `http://localhost:8081/api/v1`

### Axios Interceptor Setup
You **must** configure an Axios interceptor to automatically attach the JWT token to the `Authorization` header as a Bearer token for all protected routes.

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8081/api/v1',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token'); // Or fetch from secure cookie/store
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### Key API Endpoints Breakdown

#### Authentication (`/auth`)
| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| POST | `/auth/login` | Authenticate user | `{ username, password }` |
| POST | `/auth/register` | Register new user | `{ username, password, email, ... }` |

#### User Management (`/user` & `/admin`)
| Method | Endpoint | Description | Role Required |
| :--- | :--- | :--- | :--- |
| GET | `/user/get-profile` | Get current user's profile | Any |
| POST | `/user/update-profile` | Update profile info | Any |
| POST | `/user/update-password` | Change password | Any |
| GET | `/admin/get-all-users` | List all system users | Admin |
| POST | `/admin/update-role` | Update user roles | Admin |
| POST | `/admin/add-department`| Add a new department | Admin |

#### Patient Operations (`/patient`)
| Method | Endpoint | Description | Role Required |
| :--- | :--- | :--- | :--- |
| GET | `/patient/get-patient-profile`| Fetch detailed patient profile | Patient |
| GET | `/patient/get-all-departments`| Fetch departments to select doctor| Patient |
| GET | `/patient/get-doctors-by-department/{id}`| Fetch doctors | Patient |
| POST | `/patient/book-appointment` | Book a slot with a doctor | Patient |
| GET | `/patient/get-patient-appointments`| List my appointments | Patient |
| GET | `/patient/get-my-prescriptions`| List my prescriptions | Patient |
| GET | `/patient/get-my-bills` | List my bills | Patient |

#### Doctor Operations (`/doctor`)
| Method | Endpoint | Description | Role Required |
| :--- | :--- | :--- | :--- |
| GET | `/doctor/get-doctor-profile`| Fetch detailed doctor profile | Doctor |
| GET | `/doctor/get-doctor-appointments`| View doctor's schedule | Doctor |
| POST | `/doctor/update-appointment-status/{id}`| E.g. Mark as "Completed" | Doctor |
| POST | `/doctor/create-prescription` | Create prescription for patient | Doctor |

#### Billing & Insurance (`/payment` & `/insurance`)
| Method | Endpoint | Description | Role Required |
| :--- | :--- | :--- | :--- |
| POST | `/payment/generate-bill` | Generate a new bill | Admin/Staff |
| POST | `/insurance/add` | Add patient insurance | Admin/Patient |

---

## 5. Razorpay Payment Integration Flow

The application uses Razorpay for processing hospital bills. This requires coordination between the React frontend and the Spring Boot backend.

**Requirement**: Use the official Razorpay checkout script in your `index.html` or dynamically load it: `<script src="https://checkout.razorpay.com/v1/checkout.js"></script>`

### The Payment Workflow:
1. **Initialize Payment**: The user clicks "Pay Bill" on the frontend.
2. **Create Order**: The frontend sends a `POST` request to `/patient/pay-bill/{billId}`.
3. **Receive Order Details**: The backend returns a Razorpay Order ID, Amount, and Currency.
4. **Open Widget**: The frontend initializes the Razorpay checkout widget using the received details.
   ```javascript
   const options = {
       key: "rzp_test_SGQbuC7iT4gAVE", // Test Key from Backend
       amount: orderData.amount, 
       currency: "INR",
       name: "CareNexus Hospital",
       description: "Payment for Bill #" + billId,
       order_id: orderData.orderId,
       handler: function (response) {
           // Step 5: Verification
           verifyPayment(response);
       },
       prefill: {
           name: user.name,
           email: user.email,
           contact: user.phone
       },
       theme: { color: "#3399cc" }
   };
   const rzp = new window.Razorpay(options);
   rzp.open();
   ```
5. **Verify Signature**: Upon successful payment in the widget, Razorpay triggers the `handler` function containing `razorpay_payment_id`, `razorpay_order_id`, and `razorpay_signature`.
6. **Backend Confirmation**: Frontend sends these 3 values to `/patient/verify-payment` via a `POST` request. If the backend returns success, mark the bill as paid in the UI and show a success animation.

---

## 6. Crucial Best Practices & Deliverables

1. **Error Handling**: Use Axios interceptors to globally catch `401 Unauthorized` errors. If a 401 occurs, automatically clear the user's state/token and redirect them to the `/login` screen. Show user-friendly toast messages for `400 Bad Request` or `500 Server Error`.
2. **Form Validations**: Never trust user input. Validate emails, phone numbers, and required fields heavily on the frontend before submitting to the backend to prevent unnecessary API calls.
3. **Loading States**: Since network calls have latency, ensure every button that triggers an API call has a loading spinner or disabled state to prevent duplicate submissions (especially critical for booking appointments and payments).
4. **Security**: Avoid storing highly sensitive data in `localStorage` if possible. At minimum, ensure the JWT token is wiped upon explicitly logging out.

**Note**: Have any questions about the data models? You can consult the backend models directly, but generally, expect standard JSON payloads mapped precisely to the REST definitions in the controllers. Use TypeScript interfaces to mirror backend DTOs for type safety.
