package com.hospital.management.hospitalbackend.dto.Department;

import java.util.Set;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import lombok.Data;

@Data
public class DepartmentResponse {
    private Long id;
    private String name;
    private String description;
    private Long headDoctorId;
    private Set<DoctorResponse> doctorIds;
}
