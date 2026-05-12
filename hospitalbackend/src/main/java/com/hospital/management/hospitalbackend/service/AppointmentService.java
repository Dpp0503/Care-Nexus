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
        if(appointmentRepo.isAvailable(AppointmentRequest.getDoctorId(), LocalDate.parse(AppointmentRequest.getAppointmentDate(), java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy")), AppointmentRequest.getHourSlot()) >= 5){
            throw new RuntimeException("Select other time");
        }
        Appointment appointment = new Appointment();
        appointment.setDoctor(doctorRepo.findById(AppointmentRequest.getDoctorId()).orElseThrow(() -> new RuntimeException("Doctor not found")));
        appointment.setAppointmentDate(LocalDate.parse(AppointmentRequest.getAppointmentDate(), java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy")));
        appointment.setHourSlot(AppointmentRequest.getHourSlot());
        appointment.setReason(AppointmentRequest.getReason());
        appointment.setPatient(patientRepo.findById(Long.parseLong(patientId)).orElseThrow(() -> new RuntimeException("Patient not found")));
        appointment.setStatus(AppointmentStatus.Scheduled);
        appointmentRepo.save(appointment);

        AppointmentResponse appointmentResponse = new AppointmentResponse();
        appointmentResponse.setId(appointment.getId());
        appointmentResponse.setAppointmentDate(appointment.getAppointmentDate());
        appointmentResponse.setHourSlot(appointment.getHourSlot());
        appointmentResponse.setReason(appointment.getReason());
        appointmentResponse.setStatus(appointment.getStatus());
        appointmentResponse.setPatientId(patientRepo.findById(Long.parseLong(patientId)).orElseThrow(() -> new RuntimeException("Patient not found")).getId());
        appointmentResponse.setDoctorId(doctorRepo.findById(AppointmentRequest.getDoctorId()).orElseThrow(() -> new RuntimeException("Doctor not found")).getId());
        return appointmentResponse;
    }

    public void cancelAppointment(String appointmentId, String patientId){
        if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new RuntimeException("Appointment not found")).getStatus() == AppointmentStatus.Cancelled){
            throw new RuntimeException("Appointment is already cancelled");
        }
        if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new RuntimeException("Appointment not found")).getStatus() == AppointmentStatus.Completed){
            throw new RuntimeException("Appointment is already completed");
        }
        if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new RuntimeException("Appointment not found")).getStatus() == AppointmentStatus.Pending_Payment){
            throw new RuntimeException("Appointment is pending payment");
        }

        if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new RuntimeException("Appointment not found")).getPatient().getId() != Long.parseLong(patientId)){
            throw new RuntimeException("You are not authorized to cancel this appointment");
        }
        Appointment appointment = appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new RuntimeException("Appointment not found"));
        appointment.setStatus(AppointmentStatus.Cancelled);
        appointmentRepo.save(appointment);
    }

    public AppointmentResponse updateAppointment(String appointmentId, UpdateAppointmentRequest request, String patientId){
        if(request.getStatus() == AppointmentStatus.Cancelled){
            cancelAppointment(appointmentId, patientId);
            return null;
        }
        
        Appointment appointment = appointmentRepo.findById(Long.parseLong(appointmentId))
            .orElseThrow(() -> new RuntimeException("Appointment not found"));
            
        if(appointment.getStatus() == AppointmentStatus.Completed){
            throw new RuntimeException("Appointment is already completed");
        }
        if(appointment.getStatus() == AppointmentStatus.Pending_Payment){
            throw new RuntimeException("Appointment is already pending payment");
        }
        if(!appointment.getPatient().getId().toString().equals(patientId)){
            throw new RuntimeException("You are not authorized to update this appointment");
        }
        
        LocalDate date = parseDate(request.getAppointmentDate());

        boolean timeChanged = !appointment.getAppointmentDate().equals(date) || 
                              !appointment.getHourSlot().equals(request.getHourSlot()) || 
                              !appointment.getDoctor().getId().equals(request.getDoctorId());
        
        if (timeChanged) {
             if(appointmentRepo.isAvailable(request.getDoctorId(), date, request.getHourSlot()) >= 5){ 
                  throw new RuntimeException("Select other time");
             }
        }

        appointment.setDoctor(doctorRepo.findById(request.getDoctorId()).orElseThrow(()->new RuntimeException("Doctor not found")));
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
        return response;
    }

    public List<AppointmentResponse> getAppointments(String patientId){
        return appointmentRepo.findByPatientId(Long.parseLong(patientId)).stream().map(appointment -> {
            AppointmentResponse appointmentResponse = new AppointmentResponse();
            appointmentResponse.setId(appointment.getId());
            appointmentResponse.setAppointmentDate(appointment.getAppointmentDate());
            appointmentResponse.setHourSlot(appointment.getHourSlot());
            appointmentResponse.setReason(appointment.getReason());
            appointmentResponse.setStatus(appointment.getStatus());
            appointmentResponse.setPatientId(appointment.getPatient().getId());
            appointmentResponse.setDoctorId(appointment.getDoctor().getId());
            return appointmentResponse;
        }).collect(Collectors.toList());
    }

    public List<AppointmentResponse> getAppointmentsByDoctor(String doctorId){
        return appointmentRepo.findByDoctorId(Long.parseLong(doctorId)).stream().map(appointment -> {
            AppointmentResponse appointmentResponse = new AppointmentResponse();
            appointmentResponse.setId(appointment.getId());
            appointmentResponse.setAppointmentDate(appointment.getAppointmentDate());
            appointmentResponse.setHourSlot(appointment.getHourSlot());
            appointmentResponse.setReason(appointment.getReason());
            appointmentResponse.setStatus(appointment.getStatus());
            appointmentResponse.setPatientId(appointment.getPatient().getId());
            appointmentResponse.setDoctorId(appointment.getDoctor().getId());
            return appointmentResponse;
        }).collect(Collectors.toList());
    }

    public AppointmentResponse updateAppointmentStatusByDoctor(UpdateAppointmentRequest updateAppointmentRequest, String appointmentId)
    {
        System.out.println(updateAppointmentRequest.getStatus());
        if(appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new RuntimeException("Appointment not found")).getStatus() == updateAppointmentRequest.getStatus()){
            throw new RuntimeException("Appointment is already in " + updateAppointmentRequest.getStatus());
        }
        Appointment appointment = appointmentRepo.findById(Long.parseLong(appointmentId)).orElseThrow(() -> new RuntimeException("Appointment not found"));
        
        // Check if the NEW status is Completed (and the old one wasn't)
        if(updateAppointmentRequest.getStatus() == AppointmentStatus.Pending_Payment && appointment.getStatus() != AppointmentStatus.Pending_Payment){
            BillRequest billRequest = new BillRequest();
            billRequest.setAppointmentId(appointment.getId());
            billService.generateBill(billRequest);

            // billService.payBill(billResponse.getId()); // REMOVED auto-pay to allow Insurance/Cash choice
        }

        if(updateAppointmentRequest.getStatus() == AppointmentStatus.Completed && appointment.getStatus() != AppointmentStatus.Completed)
        {

            BillRequest billRequest = new BillRequest();
            billRequest.setAppointmentId(appointment.getId());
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
        return appointmentResponse;
    }

    public AppointmentResponse getAppointmentById(Long appointmentId){
        Appointment appointment = appointmentRepo.findById(appointmentId).orElseThrow(() -> new RuntimeException("Appointment not found"));
        AppointmentResponse appointmentResponse = new AppointmentResponse();
        appointmentResponse.setId(appointment.getId());
        appointmentResponse.setAppointmentDate(appointment.getAppointmentDate());
        appointmentResponse.setHourSlot(appointment.getHourSlot());
        appointmentResponse.setReason(appointment.getReason());
        appointmentResponse.setStatus(appointment.getStatus());
        appointmentResponse.setPatientId(appointment.getPatient().getId());
        appointmentResponse.setDoctorId(appointment.getDoctor().getId());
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
