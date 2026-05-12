package com.hospital.management.hospitalbackend.dto.Insurance;

import java.time.LocalDate;


import com.hospital.management.hospitalbackend.model.Enum.Status.InsuranceStatus;


import lombok.Data;

@Data
public class InsuranceRequest {
    private String policyNumber;
    private String provider;
    private Double coverage;
    private String startDate;
    private String endDate;
    private InsuranceStatus status; 
    private Long patientId;   
}
