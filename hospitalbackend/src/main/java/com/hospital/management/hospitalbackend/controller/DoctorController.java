package com.hospital.management.hospitalbackend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hospital.management.hospitalbackend.dto.Appointment.UpdateAppointmentRequest;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorRequest;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.dto.Prescription.PrescriptionRequest;
import com.hospital.management.hospitalbackend.dto.Prescription.PrescriptionResponse;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.service.AppointmentService;
import com.hospital.management.hospitalbackend.service.DoctorService;
import com.hospital.management.hospitalbackend.service.PrescriptionService;

import lombok.Data;

@RestController
@Data
@RequestMapping("/doctor")
public class DoctorController {
    
    private final DoctorService doctorService;
    private final AppointmentService appointmentService;
    private final PrescriptionService prescriptionService;
    
    @GetMapping("/get-doctor-profile")
    public ResponseEntity<DoctorResponse> getDoctorProfile(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(doctorService.getDoctorById(user.getId().toString()));
    }

    @PostMapping("/update-doctor-profile")
    public ResponseEntity<?> updateDoctorProfile(Authentication authentication, @RequestBody DoctorRequest request){
        Users user = (Users) authentication.getPrincipal();
        doctorService.updateDoctor(user.getId().toString(), request);
        return ResponseEntity.ok("Doctor profile updated successfully");
    }

    @DeleteMapping("/delete-doctor-profile")
    public ResponseEntity<?> deleteDoctorProfile(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        doctorService.deleteDoctor(user.getId().toString());
        return ResponseEntity.ok("Doctor Profile Deleted Successfully");
    }

    @GetMapping("/get-doctor-appointments")
    public ResponseEntity<?> getDoctorAppointments(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(appointmentService.getAppointmentsByDoctor(user.getId().toString()));
    }

    @PostMapping("/update-appointment-status/{appointmentId}")
    public ResponseEntity<?> updateAppointmentStatusByDoctor(@PathVariable String appointmentId, @RequestBody UpdateAppointmentRequest updateAppointmentRequest){
        appointmentService.updateAppointmentStatusByDoctor(updateAppointmentRequest, appointmentId);
        return ResponseEntity.ok("Appointment status updated successfully");
    }

    @PostMapping("/create-prescription")
    public ResponseEntity<?> createPrescription(@RequestBody PrescriptionRequest prescriptionRequest){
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
    public ResponseEntity<?> updatePrescription(@PathVariable String prescriptionId, @RequestBody PrescriptionRequest prescriptionRequest){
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
    
}
