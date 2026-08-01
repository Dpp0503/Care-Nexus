package com.hospital.management.hospitalbackend.dto.Doctor;

import jakarta.validation.constraints.*;


import lombok.Data;

@Data
public class DoctorRequest {
    @NotBlank(message = "name is required")
    @Size(max = 100, message = "name must not exceed 100 characters")
    private String name;
    
    @NotBlank(message = "specialization is required")
    @Size(max = 100, message = "specialization must not exceed 100 characters")
    private String specialization;
    
    @NotBlank(message = "qualification is required")
    @Size(max = 100, message = "qualification must not exceed 100 characters")
    private String qualification;
    
    @NotNull(message = "consultationFee is required")
    @Min(value = 0, message = "consultationFee cannot be negative")
    private Double consultationFee;
    
    @Size(max = 1000, message = "bio must not exceed 1000 characters")
    private String bio;
}
