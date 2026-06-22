package com.hospital.management.hospitalbackend.dto.Salary;

import lombok.Data;

@Data
public class SalaryRequest {
    private Double salary;
    private String startDate;
    private String endDate;
}
