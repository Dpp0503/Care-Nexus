package com.hospital.management.hospitalbackend.dto.Salary;

import java.time.LocalDate;
import com.hospital.management.hospitalbackend.model.Enum.Status.SalaryStatus;
import lombok.Data;

@Data
public class SalaryResponse {
    private Long id;
    private Long doctorId;
    private String doctorName;
    private Double salary;
    private LocalDate startDate;
    private LocalDate endDate;
    private SalaryStatus status;
    private String transactionId;
}
