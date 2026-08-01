import './App.css'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import ErrorBoundary from './components/ui/ErrorBoundary.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ServerErrorPage from './pages/ServerErrorPage.jsx'
import ForbiddenPage from './pages/ForbiddenPage.jsx'
import LoginPage from "./pages/LoginPage.jsx"
import RegisterPage from "./pages/RegistrationPage.jsx"
import PatientHomePage from "./pages/Patient/PatientHomePage.jsx"
import ProfileUpdatePage from "./pages/Patient/ProfileUpdatePage.jsx"
import { ProtectedRoute } from './components/ui/ProtectedRoute.jsx'
import DoctorHomePage from "./pages/Doctor/DoctorHomePage.jsx"
import AdminHomePage from "./pages/Admin/AdminHomePage.jsx"
import LogoutPage from './pages/LogoutPage.jsx'
import PatientList from './components/ui/Admin/PatientList.jsx'
import DoctorList from './components/ui/Admin/DoctorList.jsx'
import RoleRequestsList from './components/ui/Admin/RoleRequestsList.jsx'
import RoleRequestForm from './components/ui/RoleRequest/RoleRequestForm.jsx'
import DoctorUpdatePage from './pages/Doctor/DoctorUpdatePage.jsx'
import { AddDepartment } from './components/ui/Department/AddDepartment.jsx'
import DepartmentHomePage from './pages/Department/DepartmentHomePage.jsx'
import UpdateDepartment from './components/ui/Department/UpdateDepartment.jsx'
import DepartmentDetails from './components/ui/Department/DepartmentDetail.jsx'
import CreateAppointment from './components/ui/Appointment/CreateAppointment.jsx'
import PatientAppointments from './components/ui/Appointment/PateintAppointments.jsx'
import ViewAppointment from './components/ui/Appointment/ViewAppointment.jsx'
import PatientUpdateAppointment from './components/ui/Appointment/PatientUpdateAppointment.jsx'
import DoctorAppointments from './components/ui/Appointment/DoctorAppointments.jsx'
import DoctorUpdateAppointment from './components/ui/Appointment/DoctorUpdateAppointment.jsx'
import { CreatePrescription } from './components/ui/Prescription/CreatePrescription.jsx'
import { ViewPrescription } from './components/ui/Prescription/ViewPrescription.jsx'
import { UpdatePrescription } from './components/ui/Prescription/UpdatePrescription.jsx'
import PatientViewPrescription from './components/ui/Prescription/PatientViewPrescription.jsx'
import AppointmentBill from './components/ui/Bill/AppointmentBill.jsx'
import PatientBills from './components/ui/Bill/PatientBills.jsx'
import PayBill from './components/ui/Bill/PayBill.jsx'
import InsuranceDetails from './components/ui/Insurance/InsuranceDetails.jsx'
import AdminInsuranceList from './components/ui/Admin/AdminInsuranceList.jsx'
import AdminSalaryList from './components/ui/Salary/AdminSalaryList.jsx'
import DoctorSalaryView from './components/ui/Salary/DoctorSalaryView.jsx'
import DoctorDepartmentList from './components/ui/Department/DoctorDepartmentList.jsx'

function App() {

  return (
    <ErrorBoundary>
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/logout" element={<LogoutPage />} />
          <Route path="/500" element={<ServerErrorPage />} />
          <Route path="/403" element={<ForbiddenPage />} />

          {/* Patient Routes */}
          <Route element={<ProtectedRoute allowedRoles={['PATIENT']}/>}>
            <Route path="/home/patient" element={<PatientHomePage />} />
            <Route path="/update-patient-profile" element={<ProfileUpdatePage />} />
            <Route path="/patient/request-role" element={<RoleRequestForm />} />
            <Route path="/patient/appointments" element={<PatientAppointments />} />
            <Route path="/patient/view-appointment/:id" element={<ViewAppointment />} />
            <Route path="/patient/reschedule-appointment/:id" element={<PatientUpdateAppointment />} />
            <Route path="/patient/view-prescription/:prescriptionId" element={<PatientViewPrescription />} />
            <Route path="/patient/pay-bills/:id" element={<AppointmentBill />} />
            <Route path="/patient/my-bills" element={<PatientBills />} />
            <Route path="/patient/pay-bill/:billId" element={<PayBill />} />
            <Route path="/patient/insurance" element={<InsuranceDetails />} />
          </Route>

          {/* Doctor Routes */}
          <Route element={<ProtectedRoute allowedRoles={['DOCTOR']}/>}>
            <Route path="/home/doctor" element={<DoctorHomePage />} />
            <Route path="/update-doctor-profile" element={<DoctorUpdatePage />} />
            <Route path="/doctor/appointments" element={<DoctorAppointments />} />
            <Route path="/doctor/update-appointment/:id" element={<DoctorUpdateAppointment />} />
            <Route path="/doctor/create-prescription/:appointmentId" element={<CreatePrescription />} />
            <Route path="/doctor/view-prescription/:prescriptionId" element={<ViewPrescription />} />
            <Route path="/doctor/update-prescription/:prescriptionId" element={<UpdatePrescription />} />
            <Route path="/doctor/salary" element={<DoctorSalaryView />} />
            <Route path="/doctor/departments" element={<DoctorDepartmentList />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']}/>}>
            <Route path="/home/admin" element={<AdminHomePage />} />
            <Route path="/admin/patient-list" element={<PatientList />} />
            <Route path="/admin/doctor-list" element={<DoctorList />} />
            <Route path="/admin/role-requests" element={<RoleRequestsList />} />
            <Route path="/admin/add-department" element={<AddDepartment />} />
            <Route path="/admin/update-department/:id" element={<UpdateDepartment />} />
            <Route path="/admin/insurance-requests" element={<AdminInsuranceList />} />
            <Route path="/admin/salaries" element={<AdminSalaryList />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'DOCTOR', 'PATIENT']}/>}>
            <Route path="/departments" element={<DepartmentHomePage />} />
            <Route path="/department/details/:id" element={<DepartmentDetails />} />
            <Route path="/book-appointment/:doctorId" element={<CreateAppointment />} />
          </Route>

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
