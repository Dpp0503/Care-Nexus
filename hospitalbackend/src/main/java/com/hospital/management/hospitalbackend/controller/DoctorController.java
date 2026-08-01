package com.hospital.management.hospitalbackend.controller;

import jakarta.validation.Valid;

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

import com.hospital.management.hospitalbackend.dto.Appointment.AppointmentResponse;
import com.hospital.management.hospitalbackend.dto.Appointment.UpdateAppointmentRequest;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorRequest;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.dto.Prescription.PrescriptionRequest;
import com.hospital.management.hospitalbackend.dto.Prescription.PrescriptionResponse;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.service.AppointmentService;
import com.hospital.management.hospitalbackend.service.DoctorService;
import com.hospital.management.hospitalbackend.service.PrescriptionService;
import com.hospital.management.hospitalbackend.service.PatientService;
import com.hospital.management.hospitalbackend.service.SalaryService;
import com.hospital.management.hospitalbackend.dto.Salary.SalaryResponse;

import lombok.Data;

@RestController
@Data
@RequestMapping("/doctor")
public class DoctorController {
    
    private final DoctorService doctorService;
    private final AppointmentService appointmentService;
    private final PrescriptionService prescriptionService;
    private final PatientService patientService;
    private final SalaryService salaryService;
    private final com.hospital.management.hospitalbackend.service.DepartmentService departmentService;
    
    @GetMapping("/get-doctor-profile")
    public ResponseEntity<DoctorResponse> getDoctorProfile(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(doctorService.getDoctorById(user.getId().toString()));
    }

    @PostMapping("/update-doctor-profile")
    public ResponseEntity<?> updateDoctorProfile(Authentication authentication, @Valid @RequestBody DoctorRequest request){
        Users user = (Users) authentication.getPrincipal();
        DoctorResponse response = doctorService.updateDoctor(user.getId().toString(), request);
        if(response.getName() == null)
        {
            return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body("Failed to update doctor profile");
        }
        return ResponseEntity
        .status(HttpStatus.OK)
        .body(response);
    }

    @DeleteMapping("/delete-doctor-profile")
    public ResponseEntity<?> deleteDoctorProfile(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        int response =doctorService.deleteDoctor(user.getId().toString());
        if(response == 0)
        {
            return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body("Failed to delete doctor profile");
        }
        return ResponseEntity
        .status(HttpStatus.OK)
        .body("Doctor Profile Deleted Successfully");
    }

    @GetMapping("/get-doctor-appointments")
    public ResponseEntity<?> getDoctorAppointments(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        List<AppointmentResponse> response = appointmentService.getAppointmentsByDoctor(user.getId().toString());
        if(response == null)
        {
            return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body("Failed to get doctor appointments");
        }
        if(response.isEmpty())
        {
            return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body("No appointments found for doctor");
        }
        return ResponseEntity
        .status(HttpStatus.OK)
        .body(response);
    }

    @PostMapping("/update-appointment-status/{appointmentId}")
    public ResponseEntity<?> updateAppointmentStatusByDoctor(@PathVariable String appointmentId, @Valid @RequestBody UpdateAppointmentRequest updateAppointmentRequest){
        AppointmentResponse response = appointmentService.updateAppointmentStatusByDoctor(updateAppointmentRequest, appointmentId);
        if(response == null)
        {
            return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body("Failed to update appointment status");
        }
        return ResponseEntity
        .status(HttpStatus.OK)
        .body("Appointment status updated successfully");
    }

    @PostMapping("/create-prescription")
    public ResponseEntity<?> createPrescription(@Valid @RequestBody PrescriptionRequest prescriptionRequest){
        return ResponseEntity.ok(prescriptionService.createPrescription(prescriptionRequest));
    }

    @GetMapping("/get-prescription-by-patient/{patientId}")
    public ResponseEntity<?> getPrescriptionByPatient(@PathVariable Long patientId){
        return ResponseEntity.ok(prescriptionService.getPrescriptionByPatientId(patientId));
    }

    @GetMapping("/get-prescription-by-doctor/{doctorId}/{patientId}")
    public ResponseEntity<?> getPrescriptionByDoctor(@PathVariable Long doctorId, @PathVariable Long patientId){
        return ResponseEntity.ok(prescriptionService.getPrescriptionByDoctorId(doctorId, patientId));
    }

    @PostMapping("/update-prescription/{prescriptionId}")
    public ResponseEntity<?> updatePrescription(@PathVariable String prescriptionId, @Valid @RequestBody PrescriptionRequest prescriptionRequest){
        return ResponseEntity.ok(prescriptionService.updatePrescription(Long.parseLong(prescriptionId), prescriptionRequest));
    }

    @GetMapping("/get-prescription-by-id/{prescriptionId}")
    public ResponseEntity<PrescriptionResponse> getPrescriptionById(@PathVariable Long prescriptionId){
        return ResponseEntity.ok(prescriptionService.getPrescriptionById(prescriptionId));
    }

    @DeleteMapping("/delete-prescription/{prescriptionId}")
    public ResponseEntity<?> deletePrescription(@PathVariable Long prescriptionId){
        prescriptionService.deletePrescription(prescriptionId);
        return ResponseEntity.ok("Prescription deleted successfully");
    }
    
    @GetMapping("/get-patient-details/{patientId}")
    public ResponseEntity<?> getPatientDetails(@PathVariable Long patientId){
        return ResponseEntity.ok(patientService.getPatientById(patientId.toString()));
    }

    @GetMapping("/get-all-departments")
    public ResponseEntity<?> getAllDepartments(){
        return ResponseEntity.ok(departmentService.getAllDepartments());
    }

    @GetMapping("/get-doctor-departments-view")
    public ResponseEntity<?> getDoctorDepartmentsView(){
        return ResponseEntity.ok(departmentService.getDoctorDepartmentsView());
    }

    @GetMapping("/get-all-doctors")
    public ResponseEntity<?> getAllDoctors(){
        return ResponseEntity.ok(patientService.getAllDoctors());
    }

    @GetMapping("/get-department/{id}")
    public ResponseEntity<?> getDepartmentById(@PathVariable Long id){
        return ResponseEntity.ok(departmentService.getDepartmentById(id));
    }

    @GetMapping("/get-doctors-by-department/{departmentId}")
    public ResponseEntity<?> getDoctorsByDepartment(@PathVariable Long departmentId){
        return ResponseEntity.ok(departmentService.getDoctorsByDepartmentId(departmentId));
    }

    @GetMapping("/salary")
    public ResponseEntity<SalaryResponse> getMySalary(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(salaryService.getSalaryByDoctorId(user.getId()));
    }


    @GetMapping("/search-departments")
    public ResponseEntity<?> searchDepartments(@org.springframework.web.bind.annotation.RequestParam("q") String keyword){
        return ResponseEntity.ok(departmentService.searchDepartments(keyword));
    }

    @GetMapping("/search-appointments")
    public ResponseEntity<?> searchAppointments(Authentication authentication, @org.springframework.web.bind.annotation.RequestParam("q") String keyword){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(appointmentService.searchAppointmentsByDoctor(user.getId(), keyword));
    }
}
