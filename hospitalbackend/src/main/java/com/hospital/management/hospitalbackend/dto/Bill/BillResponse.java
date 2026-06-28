package com.hospital.management.hospitalbackend.dto.Bill;

import com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus;

import lombok.Data;

@Data
public class BillResponse {
    private Long id;
    private Double amount;
    private String transactionId;
    private String paymentId;
    private BillStatus status;
    private Long patient;
    private Long appointment;
    private java.time.LocalDateTime paymentDate;
}
