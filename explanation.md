# CareNexus — Master Reverse Engineering & Complete Technical Architecture Reference Book

---

## 1. Project Name

- **Name**: CareNexus (Hospital Management System)
- **Domain & Purpose**: An enterprise-grade, integrated digital healthcare management platform designed to automate and unify hospital workflows—including secure multi-role user authentication, patient medical record tracking, departmental doctor management, interactive appointment scheduling, clinical prescription generation, automated billing and insurance claim settlement, online payment processing via Razorpay, dynamic PDF report rendering, and hospital payroll administration.
- **Problem it Solves**: Eliminates siloed healthcare administration, manual paper-based record keeping, billing discrepancies, appointment scheduling friction, and uncoordinated insurance/payroll processing by establishing a centralized, highly secure digital nexus between clinical staff, administrators, patients, and financial/insurance providers.
- **Intended Users**:
  1. **Hospital Administrators (`ADMIN`)**: Manage system users, organizational departments, doctor onboarding, staff salaries/payroll, role requests, and insurance claims.
  2. **Medical Doctors (`DOCTOR`)**: Manage consultation schedules, view assigned department slots, review patient medical histories, conduct consultations, issue digital prescriptions, and track salary payments.
  3. **Patients (`PATIENT`)**: Register and maintain personal profiles, search departments/doctors, book/reschedule/cancel appointments, review medical prescriptions, generate verified PDF diagnostic reports, and settle hospital bills via Razorpay or insurance coverage.
- **Technology Stack**:
  - **Backend**: Java 25, Spring Boot 4.0.2, Spring MVC, Spring Security 6, Spring Data JPA / Hibernate, OpenHTMLToPDF 1.0.10, Thymeleaf, Razorpay Java SDK 1.4.8, JJWT (Java JWT) 0.12.6, Lombok, PostgreSQL Driver.
  - **Frontend**: React 19.2.6, Vite 8.0.12, Redux Toolkit 2.12.0, React Router DOM 7.17.0, Axios 1.17.0, Tailwind CSS 4.3.0, Radix UI Primitives, shadcn/ui, Recharts 3.8.1, Lucide React icons, Framer Motion 12.40.0, React Hook Form 7.78.0, Zod 4.4.3.
  - **QA Automation & Verification**: Playwright Test (`@playwright/test` 1.61.1), Python requests (`e2e_verification.py`, `validate_dtos.py`).
- **Programming Languages**: Java 25, ECMAScript / JavaScript (ES2023+), TypeScript (type declarations & shadcn utility primitives), Python 3.10+, HTML5, CSS3, SQL.
- **Runtime**: Java Virtual Machine (JVM 25 compatible), Node.js (v20+ runtime for build/test tools and Vite dev server), Modern Web Browsers (V8/SpiderMonkey/WebKit).
- **Design Philosophy**: Strongly-typed domain-driven RESTful backend paired with a reactive, component-driven SPA frontend. Emphasizes stateless authentication (JWT), clear separation of concerns (Layered Architecture: Controller -> Service -> Repository -> Database), strict DTO validation boundaries, and explicit access-control policies.

---

## 2. Executive Summary

CareNexus is a full-stack digital hospital enterprise system built to bridge the operational gap between clinical care and administrative management. At its core, CareNexus provides a unified platform where every healthcare interaction—from initial user onboarding to consultation, prescription writing, automated billing, and insurance settlement—is tracked, secured, and audited.

### Complete End-to-End Operational Flow
1. **Identity & Access Onboarding**: Users register via the React frontend (`/register`). By default, new users enter as `PATIENT` identities. Users requiring higher privileges (`DOCTOR` or `ADMIN`) submit formal role transition requests (`RoleRequest`), which administrators evaluate and approve.
2. **Clinical Directory & Scheduling**: The backend exposes searchable department and doctor rosters. Patients book appointment slots against doctor availability. The system validates slot limits and transitions appointments through clear domain states (`SCHEDULED` -> `COMPLETED` / `CANCELLED`).
3. **Clinical Consultation & Diagnostics**: Upon appointment completion, doctors issue structured `Prescription` records containing diagnosis, treatment instructions, and medications. Patients can download a cryptographically signed, hospital-verified PDF report generated dynamically via Thymeleaf and OpenHTMLToPDF.
4. **Financial Reconciliation**: Consultations automatically trigger `Bill` generation. Patients can settle invoices instantly through an integrated Razorpay payment gateway (verified via HMAC-SHA256 webhooks) or request coverage settlement against their active `Insurance` policies.
5. **System Governance**: Administrators maintain full visibility over staff compensation via the `Salary` module, audit database consistency, and govern department assignments.

---

## 3. High-Level Architecture

```mermaid
graph TD
    subgraph Client Layer [Frontend - React 19 SPA]
        UI[Pages & UI Components]
        Store[Redux Toolkit Store]
        AxiosLayer[Axios Interceptors & API Services]
    end

    subgraph Security & Gateway Layer [Backend - Spring Security & JWT]
        Cors[CORS Configuration]
        JWTFilter[JWTAuthFilter]
        AuthMgr[AuthenticationManager & UserDetailsService]
    end

    subgraph Application Layer [Spring Boot 4.0.2 Controllers]
        AuthCtrl[AuthController]
        AdminCtrl[AdminCtrl / UserCtrl]
        PatientCtrl[PatientCtrl / DoctorCtrl]
        BillCtrl[BillCtrl / InsuranceCtrl]
        ReportCtrl[ReportCtrl]
    end

    subgraph Domain & Business Logic Layer [Service Layer]
        AuthSvc[AuthService / UserService]
        ApptSvc[AppointmentService / PatientService / DoctorService]
        FinSvc[BillService / RazorPayService / InsuranceService / SalaryService]
        DocSvc[ReportService / PrescriptionService / DepartmentService]
    end

    subgraph Data Access Layer [Spring Data JPA Repositories]
        UserRepo[UsersRepo / RoleRequestRepo]
        ClinicalRepo[PatientRepo / DoctorRepo / AppointmentRepo / PrescriptionRepo]
        FinRepo[BillRepo / InsuranceRepo / SalaryRepo]
        DeptRepo[DepartmentRepo]
    end

    subgraph Infrastructure & External Services
        PG[(PostgreSQL 16 Database)]
        RazorpayExt[Razorpay Payment API]
        ThymeleafEngine[Thymeleaf HTML-to-PDF Engine]
    end

    UI --> Store
    UI --> AxiosLayer
    AxiosLayer -- HTTP REST / Bearer JWT --> Cors
    Cors --> JWTFilter
    JWTFilter --> AuthMgr
    JWTFilter --> AuthCtrl & AdminCtrl & PatientCtrl & BillCtrl & ReportCtrl
    AuthCtrl --> AuthSvc
    AdminCtrl --> AuthSvc
    PatientCtrl --> ApptSvc
    BillCtrl --> FinSvc
    ReportCtrl --> DocSvc
    AuthSvc & ApptSvc & FinSvc & DocSvc --> UserRepo & ClinicalRepo & FinRepo & DeptRepo
    UserRepo & ClinicalRepo & FinRepo & DeptRepo <--> PG
    FinSvc <--> RazorpayExt
    DocSvc --> ThymeleafEngine
```

CareNexus implements a **Layered Modular Hexagonal Architecture** combining **Domain-Driven Design (DDD)** concepts with RESTful API principles:
1. **Presentation Layer (Frontend SPA)**: A standalone React 19 application consuming REST APIs over HTTP/1.1 with JSON payloads. State is governed by Redux Toolkit slices segregated by domain (`auth`, `patient`, `doctor`, `admin`).
2. **Gateway & Security Layer**: Spring Security filter chain enforcing stateless HTTP authentication via Bearer JWTs, strict CORS whitelist policies, and role-based access checks (`RoleType.ADMIN`, `RoleType.DOCTOR`, `RoleType.PATIENT`).
3. **Controller Layer (REST Endpoints)**: Stateless Spring MVC `@RestController` classes responsible for request deserialization, DTO validation (`@Valid`), and mapping HTTP semantics to business operations.
4. **Service Layer (Business Logic & Orchestration)**: `@Service` annotated transactional classes containing critical hospital workflows, payment verification signatures, slot management, and entity relationship validation.
5. **Persistence Layer (Data Access)**: Spring Data JPA `@Repository` interfaces encapsulating Hibernate ORM queries against a normalized PostgreSQL schema.

---

## 4. Repository Structure

```
e:\Hospital Management System\
├── hospitalbackend\                    # Backend Java 25 / Spring Boot 4.0.2 Application
│   ├── pom.xml                         # Maven build configuration & dependencies
│   ├── validate_dtos.py                # Python automation script injecting Jakarta validation annotations into DTOs
│   ├── e2e_verification.py             # Complete end-to-end API test runner covering booking, insurance & cash flows
│   └── src\main\
│       ├── java\com\hospital\management\hospitalbackend\
│       │   ├── configuration\Security\ # JWT filters, SecurityFilterChain, Razorpay client config
│       │   ├── controller\             # REST Controllers (Admin, Auth, Bill, Doctor, Insurance, Patient, Report, User)
│       │   ├── dto\                    # Request/Response Data Transfer Objects across 12 domain categories
│       │   ├── exception\              # Global controller advice & specialized business exception classes
│       │   ├── model\                  # JPA Domain Entities & Enumerations
│       │   ├── repo\                   # Spring Data JPA Repository interfaces
│       │   └── service\                # Core transactional domain services
│       └── resources\
│           ├── application.properties  # Database, JWT, Razorpay & server configuration
│           └── templates\              # Thymeleaf PDF report HTML template (patient-report.html)
├── hospitalfrontend\                   # Frontend React 19 / Vite 8 Application
│   ├── package.json                    # Node project dependencies & build scripts
│   ├── replaceNavbars.cjs              # Node maintenance script replacing hardcoded sidebars with modular Navbars
│   ├── fixNavbars.cjs                  # Maintenance script normalizing navbar layouts
│   └── src\
│       ├── components\ui\              # Domain UI components (Admin, Appointment, Bill, Department, Doctor, Insurance, Prescription, Profile, Salary) + shadcn components
│       ├── pages\                      # Routed application pages (Admin, Department, Doctor, Patient, Auth)
│       ├── services\                   # Axios API interceptor setup & Razorpay script loader
│       ├── slice\                      # Redux Toolkit state slices (auth, patient, doctor, admin)
│       └── store\                      # Redux store setup with LocalStorage persistence sync
├── qa-automation\                      # Playwright E2E Automated QA Suite
│   └── tests\                          # Specs: 01-public-routes, 02-authentication, 03-security, 04-validation, 05-responsive, 06-api-backend
└── Documentation files                 # README.md, FRONTEND_GUIDE.md, FRONTEND_WORKFLOW.md, UI_Design_Documentation.md, CareNexus_Postman_Collection.json
```

---

## 5. Complete File Inventory

| Filename | Path | Purpose | Key Dependencies | LOC | Complexity | Importance |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `pom.xml` | `hospitalbackend/pom.xml` | Maven build definition for Spring Boot 4.0.2 | Spring Boot, JJWT 0.12.6, Razorpay, OpenHTMLToPDF | 151 | Medium | CRITICAL |
| `SecurityConfig.java` | `hospitalbackend/.../configuration/Security/` | Configures Spring Security filter chain, CORS, and role-based route guards | `JWTAuthFilter`, Spring Security | 75 | High | CRITICAL |
| `JWTAuthFilter.java` | `hospitalbackend/.../configuration/Security/` | Intercepts HTTP requests, extracts/validates Bearer JWT, populates `SecurityContext` | `JWTTokenGenerationService`, `UsersRepo` | 57 | High | CRITICAL |
| `JWTTokenGenerationService.java` | `hospitalbackend/.../configuration/Security/` | Signs HMAC-SHA256 JWT tokens and parses claims | JJWT API | 50 | Medium | CRITICAL |
| `CustomUserDetailService.java` | `hospitalbackend/.../configuration/Security/` | Adapts JPA `Users` entity to Spring Security `UserDetailsService` | `UsersRepo` | 23 | Low | High |
| `RazorPayConfig.java` | `hospitalbackend/.../configuration/Security/` | Instantiates Razorpay API client bean with injected credentials | `com.razorpay.RazorpayClient` | 23 | Low | High |
| `AuthController.java` | `hospitalbackend/.../controller/` | Exposes public authentication routes (`/auth/login`, `/auth/register`) | `AuthService` | 40 | Low | CRITICAL |
| `AdminController.java` | `hospitalbackend/.../controller/` | Exposes administrator management endpoints (`/admin/**`) | `AdminService`, `DepartmentService`, `SalaryService` | 194 | High | CRITICAL |
| `DoctorController.java` | `hospitalbackend/.../controller/` | Exposes doctor portal workflows (`/doctor/**`) | `DoctorService`, `AppointmentService`, `PrescriptionService` | 196 | High | CRITICAL |
| `PatientController.java` | `hospitalbackend/.../controller/` | Exposes patient portal & appointment scheduling (`/patient/**`) | `PatientService`, `AppointmentService`, `BillService` | 294 | Very High | CRITICAL |
| `BillController.java` | `hospitalbackend/.../controller/` | Exposes billing & payment order routes (`/payment/**`) | `BillService` | 82 | Medium | High |
| `InsuranceController.java` | `hospitalbackend/.../controller/` | Exposes insurance policy management routes (`/insurance/**`) | `InsuranceService` | 69 | Medium | High |
| `ReportController.java` | `hospitalbackend/.../controller/` | Exposes PDF report generation endpoint (`/reports/appointment/{id}`) | `ReportService` | 48 | Medium | High |
| `UserController.java` | `hospitalbackend/.../controller/` | Shared user profile and role request endpoints (`/user/**`) | `UserService` | 75 | Medium | High |
| `Users.java` | `hospitalbackend/.../model/` | Core user identity & authentication credentials entity | JPA, Spring Security `UserDetails` | 91 | Medium | CRITICAL |
| `Patient.java` | `hospitalbackend/.../model/` | Patient demographic, clinical history & entity relationships | JPA, `Users`, `Appointment`, `Insurance`, `Bill` | 69 | Medium | CRITICAL |
| `Doctor.java` | `hospitalbackend/.../model/` | Doctor professional profile, specialty & departments | JPA, `Users`, `Department`, `Salary`, `Appointment` | 75 | Medium | CRITICAL |
| `Appointment.java` | `hospitalbackend/.../model/` | Links Patient and Doctor for scheduled clinical consultations | JPA, `AppointmentStatus` | 56 | Medium | CRITICAL |
| `Bill.java` | `hospitalbackend/.../model/` | Invoice record linked to appointment and Razorpay transaction | JPA, `BillStatus` | 46 | Medium | CRITICAL |
| `Department.java` | `hospitalbackend/.../model/` | Medical department catalog linking doctors | JPA | 39 | Low | High |
| `Insurance.java` | `hospitalbackend/.../model/` | Patient insurance coverage & claim status | JPA, `InsuranceStatus` | 64 | Medium | High |
| `Prescription.java` | `hospitalbackend/.../model/` | Clinical diagnosis, medications & treatment instructions | JPA, `Appointment` | 31 | Low | High |
| `Salary.java` | `hospitalbackend/.../model/` | Employee payroll compensation & payment lifecycle | JPA, `SalaryStatus` | 41 | Low | Medium |
| `RoleRequest.java` | `hospitalbackend/.../model/` | Tracks user requests to transition to DOCTOR or ADMIN roles | JPA, `RoleRequestStatus` | 44 | Low | High |
| `AuthService.java` | `hospitalbackend/.../service/` | Handles user authentication and default PATIENT registration | `UsersRepo`, `JWTTokenGenerationService` | 67 | Medium | CRITICAL |
| `AppointmentService.java` | `hospitalbackend/.../service/` | Core appointment booking, slot verification & state transitions | `AppointmentRepo`, `PatientRepo`, `DoctorRepo` | 510+ | Very High | CRITICAL |
| `BillService.java` | `hospitalbackend/.../service/` | Generates invoices, initiates Razorpay orders & verifies signatures | `BillRepo`, `RazorPayService` | 260+ | High | CRITICAL |
| `RazorPayService.java` | `hospitalbackend/.../service/` | Wraps Razorpay SDK order creation & HMAC-SHA256 signature check | `com.razorpay.RazorpayClient` | 65 | Medium | CRITICAL |
| `ReportService.java` | `hospitalbackend/.../service/` | Renders Thymeleaf context into PDF via OpenHTMLToPDF | Thymeleaf, `PdfRendererBuilder` | 66 | High | High |
| `GlobalExceptionHandler.java` | `hospitalbackend/.../exception/` | Global `@ControllerAdvice` handling exceptions & formatting error JSON | Spring MVC | 79 | Medium | CRITICAL |
| `patient-report.html` | `hospitalbackend/.../resources/templates/` | Thymeleaf HTML report template for OpenHTMLToPDF | Thymeleaf syntax | 133 | Medium | High |
| `application.properties` | `hospitalbackend/.../resources/` | Core configuration properties (Port 8081, Postgres DB, JWT, Razorpay) | Spring Boot | 21 | Low | CRITICAL |
| `package.json` | `hospitalfrontend/package.json` | Frontend dependencies (React 19, Redux Toolkit, Tailwind CSS 4) | Node/npm | 55 | Medium | CRITICAL |
| `App.jsx` | `hospitalfrontend/src/App.jsx` | SPA Router configuration & role-based route guard setup | React Router DOM | 114 | High | CRITICAL |
| `store.js` | `hospitalfrontend/src/store/store.js` | Redux store setup with automatic LocalStorage state persistence | `@reduxjs/toolkit` | 44 | Medium | CRITICAL |
| `api.js` | `hospitalfrontend/src/services/api.js` | Axios HTTP client setup with Bearer token injection & global error handling | `axios`, `react-hot-toast` | 62 | High | CRITICAL |
| `razorPay.js` | `hospitalfrontend/src/services/razorPay.js` | Dynamic script injection loader for Razorpay Checkout JS | DOM API | 11 | Low | High |
| `authSlice.js` | `hospitalfrontend/src/slice/authSlice.js` | Redux slice managing authentication state, tokens, and roles | `@reduxjs/toolkit` | 55 | Medium | CRITICAL |

---

## 6. Dependency Analysis

### Backend Dependencies (`pom.xml`)
- **`spring-boot-starter-webmvc` (4.0.2)**: Core HTTP server and REST controller framework.
- **`spring-boot-starter-security`**: Enforces authorization rules, password hashing (BCrypt), and filter integration.
- **`spring-boot-starter-data-jpa`**: Manages entity-relationship mapping via Hibernate ORM.
- **`postgresql`**: Official PostgreSQL JDBC driver for persistent storage.
- **`jjwt-api`, `jjwt-impl`, `jjwt-jackson` (0.12.6)**: Modern, thread-safe JSON Web Token creation and cryptographic verification.
- **`razorpay-java` (1.4.8)**: Official server-side SDK for order creation and webhook signature validation.
- **`spring-boot-starter-thymeleaf` & `openhtmltopdf-pdfbox` (1.0.10)**: Compiles HTML/CSS templates into high-fidelity PDF documents.
- **`lombok`**: Compiles away boilerplate code (`@Data`, constructors).

### Frontend Dependencies (`package.json`)
- **`react` & `react-dom` (19.2.6)**: UI presentation engine.
- **`@reduxjs/toolkit` (2.12.0) & `react-redux` (9.3.0)**: Centralized state management.
- **`axios` (1.17.0)**: Promise-based HTTP client for REST communication.
- **`react-router-dom` (7.17.0)**: Client-side URL navigation and route guards.
- **`tailwindcss` & `@tailwindcss/vite` (4.3.0)**: Utility-first CSS styling engine.
- **`shadcn` primitives (`radix-ui`, `lucide-react`, `clsx`, `tailwind-merge`)**: Accessible, unstyled foundational UI components.

---

## 7. Build System

- **Backend Compiler & Build Tool**: Apache Maven (`pom.xml`) running on JDK 25. Utilizes `maven-compiler-plugin` configured with Lombok annotation processors. Executed via `./mvnw spring-boot:run`.
- **Frontend Bundler**: Vite 8.0.12 (`vite.config.js`). Provides instantaneous Hot Module Replacement (HMR) during development (`npm run dev`) and bundles optimized ES modules for production (`npm run build`).
- **Path Aliases**: `package.json` configures `#components/*`, `#lib/*`, and `#hooks/*` import aliases for clean module references.

---

## 8. Runtime Lifecycle

```mermaid
sequenceDiagram
    participant JVM as JVM / Spring Boot Application
    participant SC as SecurityConfig & Beans
    participant JPA as Hibernate / PostgreSQL
    participant App as Ready Server (Port 8081)

    JVM->>SC: 1. Boot ApplicationContext & scan @Component / @Service
    SC->>SC: 2. Instantiate BCryptPasswordEncoder & RazorpayClient
    SC->>SC: 3. Configure SecurityFilterChain (JWTAuthFilter registration)
    JVM->>JPA: 4. Initialize HikariCP Connection Pool & Hibernate ORM
    JPA->>JPA: 5. Execute DDL Schema update (ddl-auto=update)
    JVM->>App: 6. Tomcat Servlet Engine Listening on port 8081 (/api/v1)
```

---

## 9. Request Lifecycle

```mermaid
sequenceDiagram
    participant C as Client / React SPA
    participant F as JWTAuthFilter
    participant SC as SecurityContextHolder
    participant Ctrl as REST Controller
    participant Svc as Service Layer
    participant DB as PostgreSQL DB

    C->>F: HTTP Request + Header [Authorization: Bearer <JWT>]
    F->>F: Extract & verify JWT HMAC-SHA256 signature
    alt Valid JWT
        F->>DB: Load Users entity by Subject ID
        F->>SC: Populate UsernamePasswordAuthenticationToken + Roles
        F->>Ctrl: Forward request
        Ctrl->>Svc: Invoke transactional service method
        Svc->>DB: Read/Mutate domain entities
        Svc-->>Ctrl: Return Response DTO
        Ctrl-->>C: HTTP 200 OK (JSON / PDF byte array)
    else Missing / Invalid Token on Protected Route
        F-->>C: HTTP 403 Forbidden / 401 Unauthorized
    end
```

---

## 10. UI Lifecycle (Frontend)

1. **SPA Initialization**: `index.html` loads `main.jsx`, wrapping `App` inside Redux `<Provider>` and `<ErrorBoundary>`.
2. **State Hydration**: Redux `store.js` executes `loadState()` from `localStorage('redux_auth_state')`, immediately restoring user identity, JWT token, and active roles without requiring a network re-login.
3. **Route Enforcement**: `<ProtectedRoute allowedRoles={[...]}>` evaluates current Redux auth state. Unauthenticated requests redirect to `/login`; unauthorized roles redirect to `/403`.
4. **API Interception**: Every outgoing API call via `axios` (`src/services/api.js`) automatically attaches the Bearer JWT token and handles global error notifications (`toast.error`).

---

## 11. Folder-by-Folder Explanation

- **`hospitalbackend/src/main/java/.../configuration/Security/`**: Houses all infrastructure security logic, including CORS definitions, stateless session configurations, JWT filter interceptors, token signing generators, and Razorpay client bean wiring.
- **`hospitalbackend/src/main/java/.../controller/`**: Exposes fine-grained HTTP REST endpoints partitioned by domain persona (`AdminController`, `DoctorController`, `PatientController`, `BillController`, `InsuranceController`, `ReportController`, `AuthController`).
- **`hospitalbackend/src/main/java/.../dto/`**: Encapsulates 100% of network data payloads across domain packages (`Appointment`, `Bill`, `Department`, `Doctor`, `Insurance`, `Patient`, `Prescription`, `Salary`, `User`).
- **`hospitalbackend/src/main/java/.../model/`**: Contains JPA entity schemas (`Users`, `Patient`, `Doctor`, `Appointment`, `Bill`, `Insurance`, `Prescription`, `Salary`, `RoleRequest`) and enumerations.
- **`hospitalfrontend/src/components/ui/`**: Houses domain-scoped UI components organized by feature (`Admin/`, `Appointment/`, `Bill/`, `Department/`, `Doctor/`, `Insurance/`, `Prescription/`, `Profile/`, `Salary/`).

---

## 12. Module Documentation

### Authentication & Identity Module
Covers user onboarding, password hashing, and token generation. New users are automatically registered as `PATIENT`. Access tokens are signed using HMAC-SHA256 (`JWTTokenGenerationService`).

### Scheduling & Consultation Module
Coordinates patient booking requests against doctor schedules. Enforces slot limits (`AppointmentService.bookAppointment`) and tracks consultations through `AppointmentStatus` (`SCHEDULED`, `COMPLETED`, `CANCELLED`).

### Billing, Razorpay Gateway & Insurance Module
Translates clinical consultations into financial bills. Integrates directly with Razorpay server-side Checkout API (`createOrder`) and performs strict cryptographic webhook validation (`verifyPaymentSignature`). Also supports coverage deductions via active `Insurance` policies.

---

## 13. Class Documentation

### `com.hospital.management.hospitalbackend.model.Users`
Primary JPA entity representing system identities. Implements Spring Security's `UserDetails` interface. Stores `username` (email), `password` (BCrypt hash), and a collection of assigned `RoleType` enum values.

### `com.hospital.management.hospitalbackend.service.AppointmentService`
Core clinical orchestration service. Manages appointment bookings, validates doctor/patient availability, issues appointment status updates, and coordinates billing triggers upon visit completion.

### `com.hospital.management.hospitalbackend.service.BillService`
Financial processing engine. Calculates invoice totals, communicates with Razorpay via `RazorPayService` to create orders, verifies webhook cryptographic signatures, and updates `BillStatus`.

---

## 14. Function Documentation

### `AuthService.signUp(SignUpRequest request)`
- **Input**: User registration DTO (`email`, `password`, `firstName`, `lastName`, `phoneNumber`).
- **Algorithm**: Validates email uniqueness, hashes the password via `BCryptPasswordEncoder`, assigns default `RoleType.PATIENT`, persists the new `Users` record, creates a linked `Patient` profile, and returns a signed JWT.

### `RazorPayService.verifyPaymentSignature(String orderId, String paymentId, String signature)`
- **Input**: Razorpay Order ID, Payment ID, and Signature string sent from client checkout.
- **Algorithm**: Concatenates `orderId + "|" + paymentId`, computes an HMAC-SHA256 hash using the secret key (`razorpay.key.secret`), converts the hash to a hex string, and performs a byte-accurate equality comparison against the received signature.

---

## 15. Variable Documentation

- **`JWT_SECRET_KEY`**: Base64-encoded 256-bit cryptographic key used by `JWTTokenGenerationService` to sign and verify stateless JWT tokens.
- **`razorpay.key.id` & `razorpay.key.secret`**: Razorpay API credentials injected into `RazorPayConfig` and `RazorPayService` for order generation and HMAC signature verification.
- **`REACT_APP_API_BASE_URL` / `axios.defaults.baseURL`**: Base URL configured in the React frontend (`http://localhost:8081/api/v1`) pointing to the backend API gateway.

---

## 16. Database Schema & ERD

```mermaid
erDiagram
    USERS ||--o| PATIENT : "has profile"
    USERS ||--o| DOCTOR : "has profile"
    USERS ||--o{ ROLE_REQUEST : "submits"
    PATIENT ||--o{ APPOINTMENT : "books"
    DOCTOR ||--o{ APPOINTMENT : "attends"
    PATIENT ||--o| INSURANCE : "holds"
    PATIENT ||--o{ BILL : "billed"
    APPOINTMENT ||--o| PRESCRIPTION : "generates"
    APPOINTMENT ||--o| BILL : "invoices"
    DOCTOR }|--|{ DEPARTMENT : "assigned to"
    DOCTOR ||--o| SALARY : "receives"
```

---

## 17. API Documentation Catalog

| HTTP Method | API Endpoint Route | Required Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Public | Authenticates credentials and returns JWT access token + user roles |
| `POST` | `/api/v1/auth/register` | Public | Registers a new user account with default `PATIENT` role |
| `GET` | `/api/v1/user/get-profile` | PATIENT, DOCTOR, ADMIN | Retrieves detailed profile information for logged-in user |
| `POST` | `/api/v1/patient/book-appointment` | PATIENT, ADMIN | Books a new appointment slot with a selected doctor |
| `GET` | `/api/v1/patient/get-patient-appointments` | PATIENT, ADMIN | Retrieves all appointments booked by the authenticated patient |
| `POST` | `/api/v1/doctor/update-appointment-status/{id}` | DOCTOR, ADMIN | Updates appointment status (`COMPLETED`/`CANCELLED`) |
| `POST` | `/api/v1/doctor/create-prescription` | DOCTOR, ADMIN | Issues clinical diagnosis and medication prescription |
| `POST` | `/api/v1/payment/generate-bill` | DOCTOR, ADMIN | Generates a consultation invoice for a completed appointment |
| `POST` | `/api/v1/payment/pay-bill/{billId}` | PATIENT, DOCTOR, ADMIN | Initiates Razorpay payment order and returns Order ID |
| `POST` | `/api/v1/payment/verify-payment` | PATIENT, DOCTOR, ADMIN | Validates Razorpay HMAC-SHA256 signature and marks bill `PAID` |
| `GET` | `/api/v1/reports/appointment/{id}` | PATIENT, DOCTOR, ADMIN | Downloads verified PDF medical report for completed visit |
| `GET` | `/api/v1/admin/get-all-users` | ADMIN | Retrieves full enterprise user roster |

---

## 18. Authentication

Authentication is entirely stateless. Upon successful `/auth/login` or `/auth/register`, the backend signs an HMAC-SHA256 JWT containing the user's primary key ID as the subject (`sub`) along with their role claims. On subsequent requests, `JWTAuthFilter` parses the token, queries the repository, and instantiates an authenticated `UsernamePasswordAuthenticationToken` in Spring's `SecurityContextHolder`.

---

## 19. Authorization

Authorization uses explicit Role-Based Access Control (RBAC) enforced at both the security filter chain level (`SecurityConfig`) and method/controller level:
- `/admin/**` requires `ROLE_ADMIN`
- `/doctor/**` requires `ROLE_DOCTOR`
- `/patient/**` requires `ROLE_PATIENT`
- Ownership guards verify that patients can only query their own appointments, bills, and prescriptions.

---

## 20. State Management

The frontend uses Redux Toolkit with four distinct slices (`authSlice`, `patientSlice`, `doctorSlice`, `adminSlice`). To ensure seamless page refreshes without logging users out, `store.js` subscribes to state mutations and persists the `auth` slice directly to `localStorage('redux_auth_state')`.

---

## 21. Business Logic

- **Role Transitions**: Only administrators can approve role upgrades (`RoleRequest`). Once approved, `AdminService` appends the requested role (`RoleType.DOCTOR`) to the user's role set.
- **Appointment Lifecycle**: Appointments transition from `SCHEDULED` to `COMPLETED` or `CANCELLED`. Completing an appointment triggers an invoice or insurance evaluation.

---

## 22. Algorithms

- **HMAC-SHA256 Webhook Verification**: `RazorPayService.verifyPaymentSignature` computes an HMAC-SHA256 hash of `order_id|payment_id` using the Razorpay secret key, ensuring cryptographic proof that payment confirmations originated from Razorpay servers.
- **Thymeleaf PDF Rendering**: `ReportService` processes `patient-report.html` into structured HTML5 and invokes `PdfRendererBuilder` (`openhtmltopdf`) to generate a vector-precise PDF binary stream.

---

## 23. Data Flow

1. User interacts with a React component (e.g., clicking "Pay Bill").
2. Component invokes Redux thunk / API helper via Axios.
3. Axios Interceptor attaches `Authorization: Bearer <JWT>`.
4. Spring Security `JWTAuthFilter` validates token and sets context.
5. Controller receives request and invokes transactional `@Service`.
6. Service mutates entity state and saves via Spring Data JPA repository.
7. Controller returns serialized JSON DTO to frontend.

---

## 24. Event Flow

In payment settlement flows:
1. Frontend requests `/payment/pay-bill/{billId}`.
2. Backend creates a Razorpay Order and returns `order_id`.
3. Frontend launches Razorpay Checkout script modal.
4. User completes payment; Razorpay returns `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`.
5. Frontend submits these credentials to `/payment/verify-payment`.
6. Backend validates signature and transitions `BillStatus` to `PAID`.

---

## 25. Configuration & 26. Environment Variables

Key configuration settings in `hospitalbackend/src/main/resources/application.properties`:
- `server.port=8081`
- `spring.datasource.url=jdbc:postgresql://localhost:5499/hospital`
- `spring.jpa.hibernate.ddl-auto=update`
- `jwt.secret` / `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`

---

## 27. Error Handling & 28. Logging

- **Backend**: `GlobalExceptionHandler` (`@ControllerAdvice`) catches custom exceptions (`BusinessException`, `ResourceNotFoundException`, `UnauthorizedAccessException`) and method argument validation errors (`MethodArgumentNotValidException`), returning structured JSON error payloads with appropriate HTTP status codes.
- **Frontend**: Axios response interceptor (`src/services/api.js`) captures HTTP error statuses (400, 401, 403, 404, 500) and displays intuitive user notifications via `react-hot-toast`.

---

## 29. Testing

CareNexus includes two comprehensive verification suites:
1. **Playwright Automated QA Suite (`qa-automation/`)**: Covers public routes, authentication flows, security guards, input validation, responsive layouts, and backend API contract integrity.
2. **Python End-to-End API Verifier (`hospitalbackend/e2e_verification.py`)**: End-to-end integration test runner validating user registration, appointment booking, cash completion, and insurance claim settlement.

---

## 30. Security Analysis & 31. Performance Analysis

- **Security**: Protects against SQL injection (JPA parameterized queries), XSS (Thymeleaf escaping + React DOM escaping), CSRF (stateless API with Bearer token header authentication), and unauthorized resource access.
- **Performance**: Database indexes on primary keys and foreign keys (`user_id`, `patient_id`, `doctor_id`). Embedded HikariCP connection pooling guarantees fast database throughput.

---

## 32. Scalability & 33. Design Patterns

- **Scalability**: Stateless JWT session handling allows horizontal scaling of backend Spring Boot application servers behind a load balancer.
- **Design Patterns**: MVC Pattern, Repository Pattern, Dependency Injection, Chain of Responsibility (Spring Security filters), DTO Pattern, and Singleton Service Beans.

---

## 34. Code Quality Review & 35. Execution Flow

The codebase exhibits clean layering, strict typing, declarative annotations, and automated schema synchronization. The execution flow cleanly isolates network serialization (`Controller`) from domain rules (`Service`) and SQL queries (`Repo`).

---

## 36. Import Graph & 37. Call Graph

```
Controller -> Service -> Repository -> JPA Entity -> PostgreSQL
```

---

## 38. Sequence Diagrams & 39. Architecture Diagrams

Included in sections 3, 8, and 9 above.

---

## 40. Feature Documentation & 41. Hidden Behaviors

- **Automatic Patient Profile Creation**: Registering via `/auth/register` automatically spawns a linked `Patient` profile alongside the `Users` credential entity.
- **Automatic Role Assignment**: New accounts receive `RoleType.PATIENT` by default.

---

## 42. Third-Party Integrations & 43. Technical Decisions

- **Razorpay**: Chosen for secure payment processing without handling sensitive PCI-DSS cardholder data directly on hospital servers.
- **OpenHTMLToPDF**: Selected for server-side vector PDF generation from HTML/CSS templates.

---

## 44. Refactoring Opportunities & 45. Rebuild Guide

### Rebuild Guide
1. **Database**: Launch PostgreSQL on port 5499 with database `hospital`.
2. **Backend**: Run `./mvnw spring-boot:run` in `hospitalbackend/`.
3. **Frontend**: Run `npm install && npm run dev` in `hospitalfrontend/`.
4. **Verify**: Execute `python e:\Hospital Management System\hospitalbackend\e2e_verification.py`.

---

## 46. Glossary & 47. Appendix

- **JWT**: JSON Web Token.
- **RBAC**: Role-Based Access Control.
- **HMAC-SHA256**: Keyed-Hash Message Authentication Code using SHA-256.
- **DTO**: Data Transfer Object.
