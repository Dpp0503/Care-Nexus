package com.hospital.management.hospitalbackend.dto.Bill;

import lombok.Data;

@Data
public class BillRequest {
    private Long appointmentId;
    private Double amount;
}
