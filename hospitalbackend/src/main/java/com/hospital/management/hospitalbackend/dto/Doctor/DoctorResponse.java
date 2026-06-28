package com.hospital.management.hospitalbackend.dto.Doctor;

import java.util.Set;

import com.hospital.management.hospitalbackend.model.Department;

import lombok.Data;

@Data
public class DoctorResponse {
    private Long id;
    private String name;
    private String specialization;
    private String qualification;
    private Double consultationFee;
    private String bio;
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({"doctors", "headDoctor"})
    private Set<Department> departments;
    private Boolean isActive;
}
