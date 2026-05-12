# CareNexus

## Overview
**CareNexus** is a comprehensive Hospital Management System designed to streamline healthcare operations, manage patient records, handle appointments, process billing, and manage staff seamlessly. This project consists of a robust **Spring Boot** backend and a modern **React** frontend.

### Why "CareNexus"?
- **Care**: Represents the core mission of hospitals to take care of patients, as well as the engineering focus on building a secure, well-maintained software system.
- **Nexus**: Signifies a central connection point. In a healthcare context, it connects diverse entities—doctors, patients, billing, and insurance. In a technical context, it represents the seamless integration of the React frontend, the Spring Boot backend, and third-party services (like Razorpay) into one unified architecture.

## Features
- **User Authentication & Role-Based Access Control**: Secure login and registration using JWT (JSON Web Tokens). Supports different roles including Admin, Doctor, Patient, and Staff.
- **Patient Management**: Register patients, track medical history, view assigned doctors, and manage insurance details.
- **Doctor Management**: Manage doctor profiles, specialties, departments, and consultation schedules.
- **Appointment Scheduling**: Patients can easily book, reschedule, or cancel appointments. Doctors have dedicated dashboards to view and manage their upcoming appointments.
- **Billing & Payments**: Integrated with **Razorpay** for secure and seamless payment processing. Auto-generate patient bills including consultation fees, room charges, and medicine costs.
- **Insurance Processing**: Manage patient insurance details and process claims efficiently.
- **Prescription Management**: Doctors can digitally prescribe medicines and add consultation notes.
- **Staff & Payroll Management**: Manage employee salaries, roles, and organizational departments.

## Tech Stack

### Frontend
- **Framework**: React.js
- **Styling**: Tailwind CSS / Material-UI
- **State Management**: Redux Toolkit (or Context API)
- **Routing**: React Router DOM
- **API Communication**: Axios

### Backend
- **Framework**: Java 25, Spring Boot 4.0.2
- **Database**: PostgreSQL
- **ORM**: Spring Data JPA / Hibernate
- **Security**: Spring Security, JWT (jjwt)
- **Payment Gateway**: Razorpay Integration (`razorpay-java`)
- **Utility**: Lombok for boilerplate code reduction

## Project Architecture & Logic Flow

1. **Authentication Flow**:
   - User submits login credentials via the React frontend.
   - Backend validates credentials and generates a secure JWT.
   - Frontend stores the JWT (in local storage or HttpOnly cookies) and attaches it to the `Authorization` header for all subsequent API requests.

2. **Appointment Booking Flow**:
   - Patient logs in and views available doctors categorized by department.
   - Patient requests an appointment slot.
   - System validates the slot availability and creates an `Appointment` record.
   - Doctor dashboard updates in real-time to show the new appointment.

3. **Billing & Payment Flow**:
   - Post-consultation or upon discharge, an Admin calculates total charges.
   - A `Bill` entity is generated and linked to the patient.
   - Patient initiates payment from the frontend.
   - Backend calls the Razorpay API to create a secure order.
   - Frontend captures the payment via the Razorpay checkout widget.
   - Backend verifies the payment signature webhook and marks the `Bill` as PAID.

4. **Prescription Flow**:
   - Doctor views patient history and current appointment details.
   - Doctor fills out the digital prescription form.
   - Backend saves the `Prescription` linked to the patient, doctor, and specific appointment.
   - Patient can view and download the prescription from their portal.

## Database Schema (Key Entities)
- `Users`: Stores secure user credentials, roles, and core identity data.
- `Patient`: Patient-specific details, linked to `Users`.
- `Doctor`: Doctor details, specialty information, linked to `Users` and `Department`.
- `Department`: Medical departments (e.g., Cardiology, Neurology).
- `Appointment`: Relational link between Patient and Doctor containing date, time, and status.
- `Prescription`: Medical prescriptions associated with a specific appointment.
- `Bill`: Invoice details for patient visits and services.
- `Insurance`: Insurance provider and policy details for patients.
- `Salary`: Payroll and compensation information for hospital staff.

## Installation & Setup

### Prerequisites
- Node.js & npm (for Frontend)
- Java 25 & Maven (for Backend)
- PostgreSQL Server
- Razorpay Account (for API Keys)

### Backend Setup
1. Clone the repository: `git clone <repo-url>`
2. Navigate to the backend directory: `cd hospitalbackend`
3. Configure PostgreSQL database:
   - Create a database named `hospital_db` (or as per your configuration).
4. Update `src/main/resources/application.properties` (or `.yml`) with your credentials:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/hospital_db
   spring.datasource.username=your_db_user
   spring.datasource.password=your_db_password
   
   # Razorpay Credentials
   razorpay.key.id=your_razorpay_key_id
   razorpay.key.secret=your_razorpay_secret
   ```
5. Run the backend application:
   ```bash
   ./mvnw spring-boot:run
   ```
   The backend will start on `http://localhost:8080`.

### Frontend Setup
1. Navigate to the frontend directory (e.g., `cd hospital-frontend`)
2. Install necessary dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the frontend root and set the API base URL:
   ```env
   REACT_APP_API_BASE_URL=http://localhost:8080/api
   ```
4. Start the React development server:
   ```bash
   npm start
   ```
   The frontend will run on `http://localhost:3000`.

## API Endpoints (Snapshot)
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate and retrieve JWT
- `GET /api/patients` - Retrieve all patients (Admin/Doctor access)
- `POST /api/appointments` - Book a new appointment
- `POST /api/bills/pay` - Initiate Razorpay payment sequence
- *(Note: Refer to Postman collection or Swagger UI for full and detailed API documentation)*

## Future Enhancements
- Integration with external pathology and radiology labs.
- Real-time chat functionality between doctors and patients.
- Telemedicine (Video Consultation) support.
- Advanced analytics and reporting dashboard for hospital administrators.
- Automated email/SMS notifications for appointment reminders and billing.
