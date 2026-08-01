package com.hospital.management.hospitalbackend.dto.Department;

import jakarta.validation.constraints.*;


import java.util.Set;

import lombok.Data;

@Data
public class DepartmentRequest {
    @NotBlank(message = "name is required")
    private String name;
    @NotBlank(message = "description is required")
    private String description;
    @NotNull(message = "headDoctorId is required")
    @Min(value = 0, message = "headDoctorId cannot be negative")
    private Long headDoctorId;
    private Set<Long> doctorIds;
}
