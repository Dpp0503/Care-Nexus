package com.hospital.management.hospitalbackend.dto.Department;

import java.util.Set;

import lombok.Data;

@Data
public class DepartmentRequest {
    private String name;
    private String description;
    private Long headDoctorId;
    private Set<Long> doctorIds;
}
