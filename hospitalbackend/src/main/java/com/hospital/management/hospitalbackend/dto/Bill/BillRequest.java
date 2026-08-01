package com.hospital.management.hospitalbackend.dto.Bill;

import jakarta.validation.constraints.*;


import lombok.Data;

@Data
public class BillRequest {
    @NotNull(message = "appointmentId is required")
    @Min(value = 0, message = "appointmentId cannot be negative")
    private Long appointmentId;
    @NotNull(message = "amount is required")
    @Min(value = 0, message = "amount cannot be negative")
    private Double amount;
}
