package com.hospital.management.hospitalbackend.dto.Doctor;

import lombok.Data;

@Data
public class DoctorResponse {
    private Long id;
    private String name;
    private String specialization;
    private String qualification;
    private Double consultationFee;
}
