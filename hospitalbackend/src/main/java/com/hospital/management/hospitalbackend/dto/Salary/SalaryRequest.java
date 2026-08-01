package com.hospital.management.hospitalbackend.dto.Salary;

import jakarta.validation.constraints.*;


import lombok.Data;

@Data
public class SalaryRequest {
    @NotNull(message = "salary is required")
    @Min(value = 0, message = "salary cannot be negative")
    private Double salary;
    
    @NotBlank(message = "startDate is required")
    @Pattern(regexp = "^\\d{2}-\\d{2}-\\d{4}$", message = "Date format should be dd-MM-yyyy")
    private String startDate;
    
    @NotBlank(message = "endDate is required")
    @Pattern(regexp = "^\\d{2}-\\d{2}-\\d{4}$", message = "Date format should be dd-MM-yyyy")
    private String endDate;
}
