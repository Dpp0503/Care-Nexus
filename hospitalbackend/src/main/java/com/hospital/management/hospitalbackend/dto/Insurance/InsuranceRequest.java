package com.hospital.management.hospitalbackend.dto.Insurance;

import jakarta.validation.constraints.*;


import java.time.LocalDate;


import com.hospital.management.hospitalbackend.model.Enum.Status.InsuranceStatus;


import lombok.Data;

@Data
public class InsuranceRequest {
    @NotBlank(message = "policyNumber is required")
    @Size(max = 50, message = "policyNumber must not exceed 50 characters")
    private String policyNumber;
    
    @NotBlank(message = "provider is required")
    @Size(max = 100, message = "provider must not exceed 100 characters")
    private String provider;
    
    @NotNull(message = "coverage is required")
    @Min(value = 0, message = "coverage cannot be negative")
    private Double coverage;
    
    @NotBlank(message = "startDate is required")
    @Pattern(regexp = "^\\d{2}-\\d{2}-\\d{4}$", message = "Date format should be dd-MM-yyyy")
    private String startDate;
    
    @NotBlank(message = "endDate is required")
    @Pattern(regexp = "^\\d{2}-\\d{2}-\\d{4}$", message = "Date format should be dd-MM-yyyy")
    private String endDate;
    
    private InsuranceStatus status; 
    
    @NotNull(message = "patientId is required")
    @Positive(message = "patientId must be positive")
    private Long patientId;   
}
