package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Prescription.PrescriptionRequest;
import com.hospital.management.hospitalbackend.dto.Prescription.PrescriptionResponse;
import com.hospital.management.hospitalbackend.model.Appointment;
import com.hospital.management.hospitalbackend.model.Prescription;
import com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus;
import com.hospital.management.hospitalbackend.repo.AppointmentRepo;
import com.hospital.management.hospitalbackend.repo.PrescriptionRepo;

import lombok.Data;

@Data
@Service
public class PrescriptionService {

    private final PrescriptionRepo prescriptionRepo;
    private final AppointmentRepo appointmentRepo;
    
    public PrescriptionResponse createPrescription(PrescriptionRequest request) {
        Appointment appointment = appointmentRepo.findById(request.getAppointmentId())
                .orElseThrow(() -> new BusinessException("Appointment not found"));
        
        if (appointment.getStatus() != AppointmentStatus.Completed && appointment.getStatus() != AppointmentStatus.Pending_Payment) {
            throw new BusinessException("Cannot create a prescription for an appointment that is not Completed or Pending Payment.");
        }

        Prescription prescription = new Prescription();
        prescription.setDiagnosis(request.getDiagnosis());
        prescription.setInstructions(request.getInstructions());
        prescription.setMedications(request.getMedications());
        prescription.setAppointment(appointment);
        
        Prescription savedPrescription = prescriptionRepo.save(prescription);
        
        return mapToResponse(savedPrescription);
    }

    public PrescriptionResponse getPrescriptionById(Long id) {
        Prescription prescription = prescriptionRepo.findById(id)
                .orElseThrow(() -> new BusinessException("Prescription not found"));
        return mapToResponse(prescription);
    }

    public List<PrescriptionResponse> getPrescriptionByPatientId(Long patientId) {
        List<Appointment> appointments = appointmentRepo.findByPatientId(patientId);
        return appointments.stream()
                .filter(app -> app.getPrescription() != null)
                .map(app -> mapToResponse(app.getPrescription()))
                .collect(Collectors.toList());
    }

    public List<PrescriptionResponse> getPrescriptionByDoctorId(Long doctorId, Long patientId) {
        List<Appointment> appointments = appointmentRepo.findByDoctorIdAndPatientId(doctorId, patientId);
        return appointments.stream()
                .filter(app -> app.getPrescription() != null)
                .map(app -> mapToResponse(app.getPrescription()))
                .collect(Collectors.toList());
    }

    public PrescriptionResponse updatePrescription(Long id, PrescriptionRequest request) {
        Prescription prescription = prescriptionRepo.findById(id)
                .orElseThrow(() -> new BusinessException("Prescription not found"));

        prescription.setDiagnosis(request.getDiagnosis());
        prescription.setInstructions(request.getInstructions());
        prescription.setMedications(request.getMedications());
        
        if (request.getAppointmentId() != null) {
            Appointment appointment = appointmentRepo.findById(request.getAppointmentId())
                    .orElseThrow(() -> new BusinessException("Appointment not found"));
            prescription.setAppointment(appointment);
        }

        Prescription savedPrescription = prescriptionRepo.save(prescription);
        return mapToResponse(savedPrescription);
    }

    public void deletePrescription(Long id) {
        if(!prescriptionRepo.findById(id).isPresent()){
            throw new BusinessException("Prescription not found");
        }
        prescriptionRepo.deleteById(id);
    }

    private PrescriptionResponse mapToResponse(Prescription prescription) {
        PrescriptionResponse response = new PrescriptionResponse();
        response.setId(prescription.getId());
        response.setDiagnosis(prescription.getDiagnosis());
        response.setInstructions(prescription.getInstructions());
        response.setMedications(prescription.getMedications());
        response.setAppointmentId(prescription.getAppointment().getId());
        return response;
    }
}
