package com.hospital.management.hospitalbackend.model;

import java.time.LocalDate;

import com.hospital.management.hospitalbackend.model.Enum.Status.SalaryStatus;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@NoArgsConstructor
@AllArgsConstructor
public class Salary {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne
    private Doctor doctor;

    private Double salary;
    
    private Double baseSalary;

    private LocalDate startDate;

    private LocalDate endDate;

    private SalaryStatus status;

    private String transactionId;
}
