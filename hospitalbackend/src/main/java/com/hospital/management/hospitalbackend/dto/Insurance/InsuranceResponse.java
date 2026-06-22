package com.hospital.management.hospitalbackend.dto.Insurance;

import java.time.LocalDate;

import com.hospital.management.hospitalbackend.model.Enum.Status.InsuranceStatus;

import lombok.Data;

@Data
public class InsuranceResponse {
    private Long id;
    private String policyNumber;
    private String provider;
    private Double coverage;
    private Double totalClaimed;
    private LocalDate startDate;
    private LocalDate endDate;
    private InsuranceStatus status;
    private Long patientId;    
    private String patientName;
    private String patientEmail;
}
