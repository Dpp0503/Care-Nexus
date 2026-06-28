package com.hospital.management.hospitalbackend.dto.Doctor;

import lombok.Data;

@Data
public class DoctorRequest {
    private String name;
    private String specialization;
    private String qualification;
    private Double consultationFee;
    private String bio;
}
