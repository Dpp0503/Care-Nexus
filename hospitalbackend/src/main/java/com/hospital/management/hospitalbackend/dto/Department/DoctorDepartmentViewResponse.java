package com.hospital.management.hospitalbackend.dto.Department;

import java.util.List;
import lombok.Data;

@Data
public class DoctorDepartmentViewResponse {
    private Long id;
    private String name;
    private String description;
    private String headDoctorName;
    private String headDoctorSpecialization;
    private List<DoctorInfo> doctors;

    @Data
    public static class DoctorInfo {
        private Long id;
        private String name;
        private String specialization;
        private String qualification;
    }
}
