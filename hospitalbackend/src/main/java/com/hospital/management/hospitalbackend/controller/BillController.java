package com.hospital.management.hospitalbackend.controller;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hospital.management.hospitalbackend.dto.Bill.BillRequest;
import com.hospital.management.hospitalbackend.service.BillService;

import lombok.Data;

@RequestMapping("/payment")
@RestController
@Data
public class BillController {
    
    private final BillService billService;

    @PostMapping("/generate-bill")
    public ResponseEntity<?> generateBill(@Valid @RequestBody BillRequest billRequest){
        return ResponseEntity.ok(billService.generateBill(billRequest));
    }

    @PostMapping("/pay-bill/{billId}")
    public ResponseEntity<?> payBill(@PathVariable Long billId){
        return ResponseEntity.ok(billService.createPaymentOrder(billId));
    }

    @PostMapping("/verify-payment")
    public ResponseEntity<?> verifyPayment(@Valid @RequestBody java.util.Map<String, Object> data){
        Long billId = Long.parseLong(data.get("billId").toString());
        String orderId = data.get("razorpay_order_id").toString();
        String paymentId = data.get("razorpay_payment_id").toString();
        String signature = data.get("razorpay_signature").toString();
        
        return ResponseEntity.ok(billService.verifyPayment(billId, orderId, paymentId, signature));
    }

    @PostMapping("/pay-bill-insurance/{billId}")
    public ResponseEntity<?> payBillInsurance(@PathVariable Long billId){
        return ResponseEntity.ok(billService.payBillByInsurance(billId));
    }
    
    @GetMapping("/get-bill/{billId}")
    public ResponseEntity<?> getBill(@PathVariable Long billId){
        return ResponseEntity.ok(billService.getBillById(billId));
    }

    @GetMapping("/get-patient-total-bill/{patientId}")
    public ResponseEntity<?> getPatientTotalBill(@PathVariable Long patientId){
        return ResponseEntity.ok(billService.getTotalBillByPatientId(patientId));
    }

    @GetMapping("/get-patient-bills/{patientId}")
    public ResponseEntity<?> getPatientBills(@PathVariable Long patientId){
        return ResponseEntity.ok(billService.getBillsByPatient(patientId));
    }

    @GetMapping("/get-bill-by-appointment/{appointmentId}")
    public ResponseEntity<?> getBillByAppointment(@PathVariable Long appointmentId){
        return ResponseEntity.ok(billService.getBillByAppointment(appointmentId));
    }

    @GetMapping("/get-doctor-total-amount/{doctorId}")
    public ResponseEntity<?> getDoctorTotalAmount(@PathVariable Long doctorId){
        return ResponseEntity.ok(billService.getTotalAmountForDoctor(doctorId));
    }

    @GetMapping("/get-doctor-bill/{doctorId}")
    public ResponseEntity<?> getDoctorBill(@PathVariable Long doctorId){
        return ResponseEntity.ok(billService.getBillsByDoctor(doctorId));
    }

    //To add get-bill-by-doctor-status
}
