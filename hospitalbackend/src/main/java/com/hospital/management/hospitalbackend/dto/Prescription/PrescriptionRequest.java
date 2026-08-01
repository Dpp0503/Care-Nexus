package com.hospital.management.hospitalbackend.dto.Prescription;

import jakarta.validation.constraints.*;


import lombok.Data;

@Data
public class PrescriptionRequest {
    @NotBlank(message = "diagnosis is required")
    @Size(max = 1000, message = "diagnosis must not exceed 1000 characters")
    private String diagnosis;
    
    @NotBlank(message = "instructions is required")
    @Size(max = 2000, message = "instructions must not exceed 2000 characters")
    private String instructions;
    
    @NotBlank(message = "medications is required")
    @Size(max = 2000, message = "medications must not exceed 2000 characters")
    private String medications;
    
    @NotNull(message = "appointmentId is required")
    @Positive(message = "appointmentId must be positive")
    private Long appointmentId;
}
