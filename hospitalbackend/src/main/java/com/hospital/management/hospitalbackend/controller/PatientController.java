package com.hospital.management.hospitalbackend.controller;

import jakarta.validation.Valid;

import com.hospital.management.hospitalbackend.exception.BusinessException;


import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hospital.management.hospitalbackend.dto.Appointment.AppointmentRequest;
import com.hospital.management.hospitalbackend.dto.Appointment.AppointmentResponse;
import com.hospital.management.hospitalbackend.dto.Appointment.UpdateAppointmentRequest;
import com.hospital.management.hospitalbackend.dto.Patient.PatientRequest;
import com.hospital.management.hospitalbackend.dto.Patient.PatientResponse;
import com.hospital.management.hospitalbackend.dto.Bill.BillResponse;
import com.hospital.management.hospitalbackend.dto.Department.DepartmentResponse;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.dto.Prescription.PrescriptionResponse;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus;
import com.hospital.management.hospitalbackend.service.AppointmentService;
import com.hospital.management.hospitalbackend.service.BillService;
import com.hospital.management.hospitalbackend.service.DepartmentService;
import com.hospital.management.hospitalbackend.service.DoctorService;
import com.hospital.management.hospitalbackend.service.InsuranceService;
import com.hospital.management.hospitalbackend.service.PatientService;
import com.hospital.management.hospitalbackend.service.PrescriptionService;

import lombok.Data;

@RestController
@RequestMapping("/patient")
@Data
public class PatientController {
    
    private final PatientService patientService;
    private final DoctorService doctorService;
    private final AppointmentService appointmentService;
    private final DepartmentService departmentService;
    private final PrescriptionService prescriptionService;
    private final BillService billService;
    private final InsuranceService insuranceService;

    @GetMapping("/get-patient-profile")
    public ResponseEntity<PatientResponse> getPatientProfile(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(patientService.getPatientById(user.getId().toString()));
    }

    @PostMapping("/update-patient-profile")
    public ResponseEntity<PatientResponse> updatePatientProfile(Authentication authentication, @Valid @RequestBody PatientRequest request){
        Users user = (Users) authentication.getPrincipal();
        PatientResponse response = patientService.updatePatient(user.getId().toString(), request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/get-all-doctors")
    public ResponseEntity<List<DoctorResponse>> getAllDoctors(){
        System.out.println("Getting all doctors");
        return ResponseEntity.ok(patientService.getAllDoctors());
    }

    @GetMapping("/get-doctor-by-id/{doctorId}")
    public ResponseEntity<?> getDoctorById(@PathVariable Long doctorId){
        DoctorResponse res = patientService.getDoctorById(doctorId);
        if(res == null){
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body("Failed to get Doctor");
        }
        return ResponseEntity
            .status(HttpStatus.OK)
            .body(res);
    }

    @DeleteMapping("/delete-patient-profile")
    public ResponseEntity<?> deletePatientProfile(Authentication authentication)
    {
        Users user = (Users) authentication.getPrincipal();
        int response = patientService.deletePatient(user.getId().toString());
        if(response == 0)
        {
            return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body("Failed to delete patient profile");
        }
        return ResponseEntity
        .status(HttpStatus.OK)
        .body("Patient Profile Deleted Successfully");
    }

    @GetMapping("/get-patient-appointments")
    public ResponseEntity<?> getPatientAppointments(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        List<AppointmentResponse> appointments = appointmentService.getAppointments(user.getId().toString());
        if(appointments == null){
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body("Failed to get appointments");
        }
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(appointments);
    }

    @PostMapping("/book-appointment")
    public ResponseEntity<?> bookAppointment(Authentication authentication, @Valid @RequestBody AppointmentRequest appointmentRequest)
    {
        Users user = (Users) authentication.getPrincipal();
        AppointmentResponse response = appointmentService.bookAppointment(user.getId().toString(), appointmentRequest);
        if(response == null){
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body("Failed to book appointment");
        }
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(response);
    }

    @PostMapping("/update-appointment/{appointmentId}")
    public ResponseEntity<?> updateAppointment(Authentication authentication, @Valid @RequestBody UpdateAppointmentRequest updateAppointmentRequest, @PathVariable String appointmentId)
    {
        Users user = (Users) authentication.getPrincipal();
        AppointmentResponse response = appointmentService.updateAppointment(appointmentId, updateAppointmentRequest, user.getId().toString());
        if(response == null){
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body("Failed to update appointment");
        }
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(response);
    }

    @PostMapping("/cancel-appointment/{appointmentId}")
    public ResponseEntity<?> cancelAppointment(Authentication authentication, @PathVariable String appointmentId)
    {
        Users user = (Users) authentication.getPrincipal();
        int res = appointmentService.cancelAppointment(appointmentId, user.getId().toString());
        if(res == 0){
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body("Failed to cancel appointment");
        }
        return ResponseEntity
            .status(HttpStatus.OK)
            .body("Appointment cancelled successfully");
    }

    @GetMapping("/get-appointment-by-id/{appointmentId}")
    public ResponseEntity<?> getAppointmentById(Authentication authentication, @PathVariable String appointmentId){
        Users user = (Users) authentication.getPrincipal();
        AppointmentResponse appointment = appointmentService.getAppointmentById(Long.parseLong(appointmentId));
        if(appointment == null){
            return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body("Appointment not found");
        }
        if(!appointment.getPatientId().equals(user.getId())){
            return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body("Unauthorized access to appointment");
        }
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(appointment);
    }

    @GetMapping("/get-all-departments")
    public ResponseEntity<?> getAllDepartments(){
        return ResponseEntity.ok(departmentService.getAllDepartments());
    }

    @GetMapping("/get-department/{id}")
    public ResponseEntity<?> getDepartmentById(@PathVariable Long id){
        DepartmentResponse res = departmentService.getDepartmentById(id);
        if(res == null){
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body("Failed to get Department");
        }
        return ResponseEntity
            .status(HttpStatus.OK)
            .body(res);
    }

    @GetMapping("/get-doctors-by-department/{departmentId}")
    public ResponseEntity<?> getDoctorsByDepartment(@PathVariable Long departmentId){
        return ResponseEntity.ok(departmentService.getDoctorsByDepartmentId(departmentId));
    }

    @GetMapping("/get-prescription-by-id/{prescriptionId}")
    public ResponseEntity<PrescriptionResponse> getPrescriptionById(Authentication authentication, @PathVariable String prescriptionId){
        Users user = (Users) authentication.getPrincipal();
        PrescriptionResponse prescription = prescriptionService.getPrescriptionById(Long.parseLong(prescriptionId));
        
        // Ownership Check
        AppointmentResponse appointment = appointmentService.getAppointmentById(prescription.getAppointmentId());
        if(!appointment.getPatientId().equals(user.getId())){
             throw new BusinessException("Unauthorized access to prescription");
        }
        return ResponseEntity.ok(prescription);
    }

    @GetMapping("/get-my-prescriptions")
    public ResponseEntity<?> getMyPrescriptions(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(prescriptionService.getPrescriptionByPatientId(user.getId()));
    }

    @GetMapping("/get-bill-by-status/{status}")
    public ResponseEntity<?> getBillByStatus(Authentication authentication, @PathVariable BillStatus status){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(billService.getBillsByStatus(user.getId(), status));
    }

    @GetMapping("/get-bill-by-id/{billId}")
    public ResponseEntity<?> getBillById(@PathVariable String billId){
        return ResponseEntity.ok(billService.getBillById(Long.parseLong(billId)));
    }

    @GetMapping("/get-my-bills")
    public ResponseEntity<?> getBillByPatient(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(billService.getBillsByPatient(user.getId()));
    }

    @GetMapping("/get-my-bills-by-appointment/{appointmentId}")
    public ResponseEntity<?> getBillByAppointment(Authentication authentication, @PathVariable String appointmentId){
        Users user = (Users) authentication.getPrincipal();
        BillResponse bill = billService.getBillByAppointment(Long.parseLong(appointmentId));
        if(!bill.getPatient().equals(user.getId())){
            throw new BusinessException("Unauthorized access to bill");
        }
        return ResponseEntity.ok(bill);
    }

    @GetMapping("/get-my-insurance")
    public ResponseEntity<?> getMyInsurance(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(insuranceService.getPatientInsurance(user.getId()));
    }

    @PostMapping("/pay-bill/{billId}")
    public ResponseEntity<?> payBill(Authentication authentication, @PathVariable Long billId){
        Users user = (Users) authentication.getPrincipal();
       AppointmentResponse appointment = appointmentService.getAppointmentById(billService.getBillById(billId).getAppointment());
       if(!appointment.getPatientId().equals(user.getId())){
           throw new BusinessException("Unauthorized access to bill");
       }
        return ResponseEntity.ok(billService.createPaymentOrder(billId));
    }

    @PostMapping("/verify-payment")
    public ResponseEntity<?> verifyPayment(Authentication authentication, @Valid @RequestBody java.util.Map<String, Object> data){
        Users user = (Users) authentication.getPrincipal();
        Long billId = Long.parseLong(data.get("billId").toString());
        
        AppointmentResponse appointment = appointmentService.getAppointmentById(billService.getBillById(billId).getAppointment());
        if(!appointment.getPatientId().equals(user.getId())){
            throw new BusinessException("Unauthorized access to bill");
        }

        String orderId = data.get("razorpay_order_id").toString();
        String paymentId = data.get("razorpay_payment_id").toString();
        String signature = data.get("razorpay_signature").toString();
        
        return ResponseEntity.ok(billService.verifyPayment(billId, orderId, paymentId, signature));
    }

    @GetMapping("/search-doctors")
    public ResponseEntity<?> searchDoctors(@org.springframework.web.bind.annotation.RequestParam("q") String keyword){
        return ResponseEntity.ok(doctorService.searchDoctors(keyword));
    }

    @GetMapping("/search-departments")
    public ResponseEntity<?> searchDepartments(@org.springframework.web.bind.annotation.RequestParam("q") String keyword){
        return ResponseEntity.ok(departmentService.searchDepartments(keyword));
    }

}
