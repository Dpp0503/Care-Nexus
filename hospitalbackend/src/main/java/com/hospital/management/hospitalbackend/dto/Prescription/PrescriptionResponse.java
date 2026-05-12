package com.hospital.management.hospitalbackend.dto.Prescription;


import lombok.Data;

@Data
public class PrescriptionResponse {
    private Long id;
    private String diagnosis;
    private String instructions;
    private String medications;
    private Long appointmentId;
}
