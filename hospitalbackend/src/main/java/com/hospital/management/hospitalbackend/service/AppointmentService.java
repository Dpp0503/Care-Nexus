package com.hospital.management.hospitalbackend.service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Appointment.AppointmentRequest;
import com.hospital.management.hospitalbackend.dto.Appointment.AppointmentResponse;
import com.hospital.management.hospitalbackend.dto.Appointment.UpdateAppointmentRequest;
import com.hospital.management.hospitalbackend.dto.Bill.BillRequest;
import com.hospital.management.hospitalbackend.dto.Bill.BillResponse;
import com.hospital.management.hospitalbackend.exception.InvalidAppointmentStateException;
import com.hospital.management.hospitalbackend.exception.ResourceNotFoundException;
import com.hospital.management.hospitalbackend.exception.SlotFullException;
import com.hospital.management.hospitalbackend.exception.UnauthorizedAccessException;
import com.hospital.management.hospitalbackend.model.Appointment;
import com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus;
import com.hospital.management.hospitalbackend.repo.AppointmentRepo;
import com.hospital.management.hospitalbackend.repo.DoctorRepo;
import com.hospital.management.hospitalbackend.repo.PatientRepo;

import jakarta.transaction.Transactional;
import lombok.Data;

@Transactional
@Service
@Data
public class AppointmentService {
    
    private final AppointmentRepo appointmentRepo;
    private final PatientRepo patientRepo;
    private final DoctorRepo doctorRepo;
    private final BillService billService;

    public AppointmentResponse bookAppointment(String patientId, AppointmentRequest AppointmentRequest)
    {
        try {
            if(appointmentRepo.isAvailable(AppointmentRequest.getDoctorId(), LocalDate.parse(AppointmentRequest.getAppointmentDate(), java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy")), AppointmentRequest.getHourSlot()) >= 5){
                throw new SlotFullException("Select other time");
            }
            Appointment appointment = new Appointment();
            appointment.setDoctor(doctorRepo.findById(AppointmentRequest.getDoctorId()).orElseThrow(() -> new ResourceNotFoundException("Doctor not found")));
            appointment.setAppointmentDate(LocalDate.parse(AppointmentRequest.getAppointmentDate(), java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy")));
            appointment.setHourSlot(AppointmentRequest.getHourSlot());
            appointment.setReason(AppointmentRequest.getReason());
            appointment.setPatient(patientRepo.findById(Long.parseLong(patientId)).orElseThrow(() -> new ResourceNotFoundException("Patient not found")));
            appointment.setStatus(AppointmentStatus.Scheduled);
            appointmentRepo.save(appointment);
    
            AppointmentResponse appointmentResponse = new AppointmentResponse();
            appointmentResponse.setId(appointment.getId());
            appointmentResponse.setAppointmentDate(appointment.getAppointmentDate());
            appointmentResponse.setHourSlot(appointment.getHourSlot());
            appointmentResponse.setReason(appointment.getReason());
            appointmentResponse.setStatus(appointment.getStatus());
            appointmentResponse.setPatientId(patientRepo.findById(Long.parseLong(patientId)).orElseThrow(() -> new ResourceNotFoundException("Patient not found")).getId());
            appointmentResponse.setDoctorId(doctorRepo.findById(AppointmentRequest.getDoctorId()).orElseThrow(() -> new ResourceNotFoundException("Doctor not found")).getId());
            appointmentResponse.setDoctorName(appointment.getDoctor().getName());
            if (appointment.getPrescription() != null) {
                appointmentResponse.setPrescriptionId(appointment.getPrescription().getId());
            }
            return appointmentResponse;
        } catch (Exception e) {
            System.out.println("Error in AppointmentService.bookAppointment: " + e.getMessage());
            throw e; // Throw so that ControllerAdvice can handle it
        }
    }

    public int cancelAppointment(String appointmentId, String patientId){
        try {
            if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new ResourceNotFoundException("Appointment not found")).getStatus() == AppointmentStatus.Cancelled){
                throw new InvalidAppointmentStateException("Appointment is already cancelled");
            }
            if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new ResourceNotFoundException("Appointment not found")).getStatus() == AppointmentStatus.Completed){
                throw new InvalidAppointmentStateException("Appointment is already completed");
            }
            if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new ResourceNotFoundException("Appointment not found")).getStatus() == AppointmentStatus.Pending_Payment){
                throw new InvalidAppointmentStateException("Appointment is pending payment");
            }
    
            if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new ResourceNotFoundException("Appointment not found")).getPatient().getId() != Long.parseLong(patientId)){
                throw new UnauthorizedAccessException("You are not authorized to cancel this appointment");
            }
            Appointment appointment = appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
            appointment.setStatus(AppointmentStatus.Cancelled);
            appointmentRepo.save(appointment);
            return 1;
        } catch (Exception e) {
            throw e;
        }
    }

    public AppointmentResponse updateAppointment(String appointmentId, UpdateAppointmentRequest request, String patientId){
       try {
         if(request.getStatus() == AppointmentStatus.Cancelled){
             cancelAppointment(appointmentId, patientId);
             return null;
         }
         
         Appointment appointment = appointmentRepo.findById(Long.parseLong(appointmentId))
             .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
             
         if(appointment.getStatus() == AppointmentStatus.Completed){
             throw new InvalidAppointmentStateException("Appointment is already completed");
         }
         if(appointment.getStatus() == AppointmentStatus.Pending_Payment){
             throw new InvalidAppointmentStateException("Appointment is already pending payment");
         }
         if(!appointment.getPatient().getId().toString().equals(patientId)){
             throw new UnauthorizedAccessException("You are not authorized to update this appointment");
         }
         
         if(!appointment.getDoctor().getId().equals(request.getDoctorId())){
             throw new UnauthorizedAccessException("You cannot change the doctor for an existing appointment");
         }
         
         LocalDate date = parseDate(request.getAppointmentDate());
 
         boolean timeChanged = !appointment.getAppointmentDate().equals(date) || 
                               !appointment.getHourSlot().equals(request.getHourSlot());
         
         if (timeChanged) {
              if(appointmentRepo.isAvailable(appointment.getDoctor().getId(), date, request.getHourSlot()) >= 5){ 
                   throw new SlotFullException("Select other time");
              }
         }
         appointment.setAppointmentDate(date);
         appointment.setHourSlot(request.getHourSlot());
         appointment.setReason(request.getReason());
         
         Appointment saved = appointmentRepo.save(appointment);
         
         AppointmentResponse response = new AppointmentResponse();
         response.setId(saved.getId());
         response.setAppointmentDate(saved.getAppointmentDate());
         response.setHourSlot(saved.getHourSlot());
         response.setStatus(saved.getStatus());
         response.setReason(saved.getReason());
         response.setPatientId(saved.getPatient().getId());
         response.setDoctorId(saved.getDoctor().getId());
         response.setDoctorName(saved.getDoctor().getName());
         if (saved.getPrescription() != null) {
             response.setPrescriptionId(saved.getPrescription().getId());
         }
         return response;
       } catch (Exception e) {
        throw e;
    }
    }

    public List<AppointmentResponse> getAppointments(String patientId){
       try {
         return appointmentRepo.findByPatientId(Long.parseLong(patientId)).stream().map(appointment -> {
             AppointmentResponse appointmentResponse = new AppointmentResponse();
             appointmentResponse.setId(appointment.getId());
             appointmentResponse.setAppointmentDate(appointment.getAppointmentDate());
             appointmentResponse.setHourSlot(appointment.getHourSlot());
             appointmentResponse.setReason(appointment.getReason());
             if (appointment.getBill() != null && 
                 (appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAYMENT_INSURANCE ||
                  appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAID ||
                  appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAID_BY_CASH)) {
                 appointmentResponse.setStatus(com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus.Completed);
             } else {
                 appointmentResponse.setStatus(appointment.getStatus());
             }
             appointmentResponse.setPatientId(appointment.getPatient().getId());
             appointmentResponse.setDoctorId(appointment.getDoctor().getId());
             appointmentResponse.setDoctorName(appointment.getDoctor().getName());
             if (appointment.getPrescription() != null) {
                 appointmentResponse.setPrescriptionId(appointment.getPrescription().getId());
             }
             return appointmentResponse;
         }).collect(Collectors.toList());
       } catch (Exception e) {
        throw e;
    }
    }

    public List<AppointmentResponse> getAppointmentsByDoctor(String doctorId){
        try {
            return appointmentRepo.findByDoctorId(Long.parseLong(doctorId)).stream().map(appointment -> {
                AppointmentResponse appointmentResponse = new AppointmentResponse();
                appointmentResponse.setId(appointment.getId());
                appointmentResponse.setAppointmentDate(appointment.getAppointmentDate());
                appointmentResponse.setHourSlot(appointment.getHourSlot());
                appointmentResponse.setReason(appointment.getReason());
                if (appointment.getBill() != null && 
                    (appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAYMENT_INSURANCE ||
                     appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAID ||
                     appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAID_BY_CASH)) {
                    appointmentResponse.setStatus(com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus.Completed);
                } else {
                    appointmentResponse.setStatus(appointment.getStatus());
                }
                appointmentResponse.setPatientId(appointment.getPatient().getId());
                appointmentResponse.setDoctorId(appointment.getDoctor().getId());
                appointmentResponse.setDoctorName(appointment.getDoctor().getName());
                if (appointment.getPrescription() != null) {
                    appointmentResponse.setPrescriptionId(appointment.getPrescription().getId());
                }
                return appointmentResponse;
            }).collect(Collectors.toList());
        } catch (Exception e) {
            return null;
        }
    }

    public List<AppointmentResponse> searchAppointmentsByDoctor(Long doctorId, String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return new java.util.ArrayList<>();
        }
        
        String cleanKeyword = keyword.toLowerCase().replace("appointment", "").replace("#", "").trim();
        Long searchId = -1L;
        try {
            searchId = Long.parseLong(cleanKeyword);
        } catch (NumberFormatException e) {
            // Not a number
        }

        List<Appointment> appointments;
        if (searchId != -1L) {
            appointments = appointmentRepo.searchAppointmentsByDoctorWithId(doctorId, keyword, searchId);
        } else {
            appointments = appointmentRepo.searchAppointmentsByDoctor(doctorId, keyword);
        }

        return appointments.stream().map(appointment -> {
                AppointmentResponse appointmentResponse = new AppointmentResponse();
                appointmentResponse.setId(appointment.getId());
                appointmentResponse.setAppointmentDate(appointment.getAppointmentDate());
                appointmentResponse.setHourSlot(appointment.getHourSlot());
                appointmentResponse.setReason(appointment.getReason());
                if (appointment.getBill() != null && 
                    (appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAYMENT_INSURANCE ||
                     appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAID ||
                     appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAID_BY_CASH)) {
                    appointmentResponse.setStatus(com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus.Completed);
                } else {
                    appointmentResponse.setStatus(appointment.getStatus());
                }
                appointmentResponse.setPatientId(appointment.getPatient().getId());
                appointmentResponse.setDoctorId(appointment.getDoctor().getId());
                appointmentResponse.setDoctorName(appointment.getDoctor().getName());
                if (appointment.getPrescription() != null) {
                    appointmentResponse.setPrescriptionId(appointment.getPrescription().getId());
                }
                return appointmentResponse;
        }).collect(Collectors.toList());
    }

    public AppointmentResponse updateAppointmentStatusByDoctor(UpdateAppointmentRequest updateAppointmentRequest, String appointmentId)
    {
       try {
         System.out.println(updateAppointmentRequest.getStatus());
         if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new ResourceNotFoundException("Appointment not found")).getStatus() == updateAppointmentRequest.getStatus()){
             throw new InvalidAppointmentStateException("Appointment is already in " + updateAppointmentRequest.getStatus());
         }
         Appointment appointment = appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
         
         if(updateAppointmentRequest.getStatus() == AppointmentStatus.Pending_Payment && appointment.getStatus() != AppointmentStatus.Pending_Payment){
             BillRequest billRequest = new BillRequest();
             billRequest.setAppointmentId(appointment.getId());
             if (updateAppointmentRequest.getAmount() != null) {
                 billRequest.setAmount(updateAppointmentRequest.getAmount());
             }
             billService.generateBill(billRequest);
         }
 
         if(updateAppointmentRequest.getStatus() == AppointmentStatus.Completed && appointment.getStatus() != AppointmentStatus.Completed)
         {
             BillRequest billRequest = new BillRequest();
             billRequest.setAppointmentId(appointment.getId());
             if (updateAppointmentRequest.getAmount() != null) {
                 billRequest.setAmount(updateAppointmentRequest.getAmount());
             }
             BillResponse billResponse = billService.generateBill(billRequest);
             if (updateAppointmentRequest.isCashPayment()) {
                 billService.payBillByCash(billResponse.getId());
             }
         }
         
         appointment.setStatus(updateAppointmentRequest.getStatus());
         Appointment saved = appointmentRepo.save(appointment);
         
         AppointmentResponse appointmentResponse = new AppointmentResponse();
         appointmentResponse.setId(saved.getId());
         appointmentResponse.setAppointmentDate(saved.getAppointmentDate());
         appointmentResponse.setHourSlot(saved.getHourSlot());
         appointmentResponse.setReason(saved.getReason());
         appointmentResponse.setStatus(saved.getStatus());
         appointmentResponse.setPatientId(saved.getPatient().getId());
         appointmentResponse.setDoctorId(saved.getDoctor().getId());
         appointmentResponse.setDoctorName(saved.getDoctor().getName());
         if (saved.getPrescription() != null) {
             appointmentResponse.setPrescriptionId(saved.getPrescription().getId());
         }
         return appointmentResponse;
       } catch (Exception e) {
        throw e;
    }
    }

    public AppointmentResponse getAppointmentById(Long appointmentId){
        Appointment appointment = appointmentRepo.findById(appointmentId).orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        AppointmentResponse appointmentResponse = new AppointmentResponse();
        appointmentResponse.setId(appointment.getId());
        appointmentResponse.setAppointmentDate(appointment.getAppointmentDate());
        appointmentResponse.setHourSlot(appointment.getHourSlot());
        appointmentResponse.setReason(appointment.getReason());
        if (appointment.getBill() != null && 
            (appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAYMENT_INSURANCE ||
             appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAID ||
             appointment.getBill().getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus.PAID_BY_CASH)) {
            appointmentResponse.setStatus(com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus.Completed);
        } else {
            appointmentResponse.setStatus(appointment.getStatus());
        }
        appointmentResponse.setPatientId(appointment.getPatient().getId());
        appointmentResponse.setDoctorId(appointment.getDoctor().getId());
        appointmentResponse.setDoctorName(appointment.getDoctor().getName());
        if (appointment.getPrescription() != null) {
            appointmentResponse.setPrescriptionId(appointment.getPrescription().getId());
        }

        String deptName = "N/A";
        if(appointment.getDoctor() != null && appointment.getDoctor().getDepartments() != null && !appointment.getDoctor().getDepartments().isEmpty()){
            deptName = appointment.getDoctor().getDepartments().iterator().next().getName();
        }
        appointmentResponse.setDepartmentName(deptName);

        return appointmentResponse;
    }

    private LocalDate parseDate(String dateStr) {
        try {
            return LocalDate.parse(dateStr);
        } catch (Exception e) {
            return LocalDate.parse(dateStr, java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy"));
        }
    }
}
