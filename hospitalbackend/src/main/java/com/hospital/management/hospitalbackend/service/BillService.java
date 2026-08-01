package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Bill.BillRequest;
import com.hospital.management.hospitalbackend.dto.Bill.BillResponse;
import com.hospital.management.hospitalbackend.model.Appointment;
import com.hospital.management.hospitalbackend.model.Bill;
import com.hospital.management.hospitalbackend.model.Insurance;
import com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus;
import com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus;
import com.hospital.management.hospitalbackend.repo.AppointmentRepo;
import com.hospital.management.hospitalbackend.repo.BillRepo;
import com.hospital.management.hospitalbackend.repo.InsuranceRepo;

import jakarta.transaction.Transactional;
import lombok.Data;

@Service
@Data
@Transactional
public class BillService {

    private final BillRepo billRepo;
    private final AppointmentRepo appointmentRepo;
    private final InsuranceRepo insuranceRepo;
    private final RazorPayService razorPayService;

    public BillResponse generateBill(BillRequest billRequest) {
        Appointment appointment = appointmentRepo.findById(billRequest.getAppointmentId())
                .orElseThrow(() -> new BusinessException("Appointment not found"));
        
        if(appointment.getBill() != null){
            return mapToResponse(appointment.getBill());
        }

        if(appointment.getStatus() == AppointmentStatus.Completed){
            throw new BusinessException("Appointment is already completed");
        }

        if(appointment.getStatus() == AppointmentStatus.Cancelled){
            throw new BusinessException("Appointment is cancelled");
        }
        Bill bill = new Bill();
        bill.setAppointment(appointment);
        bill.setPatient(appointment.getPatient());
        

        if (billRequest.getAmount() != null) {
            bill.setAmount(billRequest.getAmount());
        } else {
            Double fee = appointment.getDoctor().getConsultationFee();
            System.out.println("Doctor Fee: " + fee);
            bill.setAmount(fee != null ? fee : 0.0);
        }
        
        bill.setStatus(BillStatus.PENDING); 
        
        Bill savedBill = billRepo.save(bill);
        return mapToResponse(savedBill);
    }

    public BillResponse createPaymentOrder(Long billId) {
        Bill bill = billRepo.findById(billId)
                .orElseThrow(() -> new BusinessException("Bill not found"));
        
        if (bill.getStatus() == BillStatus.PAID) {
            throw new BusinessException("Bill is already paid");
        }


        String orderId = razorPayService.createOrder(bill.getAmount(), "INR", bill.getId().intValue());
        bill.setTransactionId(orderId);
        // Do NOT set as PAID here. Wait for verification.Wx
        
        Bill savedBill = billRepo.save(bill);
        return mapToResponse(savedBill);
    }

    public BillResponse verifyPayment(Long billId, String orderId, String paymentId, String signature) {
        Bill bill = billRepo.findById(billId)
                .orElseThrow(() -> new BusinessException("Bill not found"));

        boolean isValid = razorPayService.verifyPaymentSignature(orderId, paymentId, signature);
        
        if(!isValid){
            throw new BusinessException("Payment signature verification failed");
        }

        bill.setStatus(BillStatus.PAID);
        bill.setPaymentDate(LocalDateTime.now());
        bill.setTransactionId(orderId); // Ensure it's set
        bill.setPaymentId(paymentId);
        
        Bill savedBill = billRepo.save(bill);
        
        Appointment appointment = appointmentRepo.findById(bill.getAppointment().getId())
                .orElseThrow(() -> new BusinessException("Appointment not found"));
        appointment.setStatus(AppointmentStatus.Completed);
        appointmentRepo.save(appointment);

        return mapToResponse(savedBill);
    }

    public BillResponse payBillByCash(Long billId)
    {
        Bill bill = billRepo.findById(billId)
                .orElseThrow(() -> new BusinessException("Bill not found"));
        Appointment appointment = appointmentRepo.findById(bill.getAppointment().getId())
                .orElseThrow(() -> new BusinessException("Appointment not found"));
        if (bill.getStatus() == BillStatus.PAID) {
            throw new BusinessException("Bill is already paid");
        }
        if (bill.getStatus() == BillStatus.PAID_BY_CASH) {
            throw new BusinessException("Bill is already paid");
        }
        bill.setStatus(BillStatus.PAID_BY_CASH);
        bill.setPaymentDate(LocalDateTime.now());
        
        Bill savedBill = billRepo.save(bill);
        return mapToResponse(savedBill);
    }

    public BillResponse getBillByAppointment(Long appointmentId) {
        Appointment appointment = appointmentRepo.findById(appointmentId)
                .orElseThrow(() -> new BusinessException("Appointment not found"));
        
        Bill bill = appointment.getBill();
        if (bill == null) {
            throw new BusinessException("Bill not found for this appointment");
        }
        return mapToResponse(bill);
    }

    public List<BillResponse> getBillsByPatient(Long patientId) {
        return billRepo.findByPatientId(patientId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<BillResponse> getBillsByDoctor(Long doctorId) {
        return billRepo.findByAppointmentDoctorId(doctorId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<BillResponse> getBillsByStatus(Long patientId, BillStatus status) {
        return billRepo.findByPatientIdAndStatus(patientId, status).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    public BillResponse getBillById(Long id) {
        Bill bill = billRepo.findById(id)
                .orElseThrow(() -> new BusinessException("Bill not found"));
        return mapToResponse(bill);
    }
    
    public Double getTotalBillByPatientId(Long patientId) {
        return billRepo.findByPatientId(patientId).stream()
                .mapToDouble(Bill::getAmount)
                .sum();
    }
    
    public Double getTotalAmountForDoctor(Long doctorId) {
        return billRepo.findByAppointmentDoctorId(doctorId).stream()
                .mapToDouble(Bill::getAmount)
                .sum();
    }

    public BillResponse payBillByInsurance(Long billId)
    {
        Bill bill = billRepo.findById(billId).orElseThrow(() -> new BusinessException("Bill not found"));
        if(bill.getStatus() == BillStatus.PAID)
        {
            throw new BusinessException("Bill is already paid");
        }
        if(bill.getAppointment().getStatus() == AppointmentStatus.Completed)
        {
            throw new BusinessException("Appointment is already completed");
        }
        if(bill.getAppointment().getStatus() == AppointmentStatus.Scheduled)
        {
            throw new BusinessException("Appointment is not started yet");
        }
        if(bill.getAppointment().getStatus() == AppointmentStatus.Cancelled)
        {
            throw new BusinessException("Appointment is cancelled");
        }
        Insurance insurance = insuranceRepo.findByPatientId(bill.getPatient().getId()).orElseThrow(()-> new BusinessException("No Insurance Found for The Patient"));
        if(insurance.getStatus() != com.hospital.management.hospitalbackend.model.Enum.Status.InsuranceStatus.ACTIVE) {
            throw new BusinessException("Insurance is not active. Current status is " + insurance.getStatus());
        }
        if(insurance.getTotalClaimed()+bill.getAmount() > insurance.getCoverage())
        {
            throw new BusinessException("Insurance coverage is exceeded");
        }
        if(insurance.getEndDate().isBefore(LocalDate.now()))
        {
            throw new BusinessException("Insurance is expired");
        }
        insurance.setTotalClaimed(insurance.getTotalClaimed()+bill.getAmount());
        insuranceRepo.save(insurance);
        bill.setStatus(BillStatus.PAYMENT_INSURANCE);
        bill.setTransactionId(UUID.randomUUID().toString());
        bill.setPaymentDate(LocalDateTime.now());
        Bill savedBill = billRepo.save(bill);
        Appointment appointment = appointmentRepo.findById(bill.getAppointment().getId())
                .orElseThrow(() -> new BusinessException("Appointment not found"));
        appointment.setStatus(AppointmentStatus.Completed);
        appointmentRepo.saveAndFlush(appointment);
        return mapToResponse(savedBill);
    }

    private BillResponse mapToResponse(Bill bill) {
        BillResponse response = new BillResponse();
        response.setId(bill.getId());
        response.setAmount(bill.getAmount());
        response.setTransactionId(bill.getTransactionId());
        response.setPaymentId(bill.getPaymentId());
        response.setStatus(bill.getStatus());
        response.setPaymentDate(bill.getPaymentDate());
        if (bill.getPatient() != null) {
            response.setPatient(bill.getPatient().getId());
        }
        if (bill.getAppointment() != null) {
            response.setAppointment(bill.getAppointment().getId());
        }
        return response;
    }
}
