package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Salary.SalaryRequest;
import com.hospital.management.hospitalbackend.dto.Salary.SalaryResponse;
import com.hospital.management.hospitalbackend.model.Doctor;
import com.hospital.management.hospitalbackend.model.Salary;
import com.hospital.management.hospitalbackend.model.Enum.Status.SalaryStatus;
import com.hospital.management.hospitalbackend.repo.DoctorRepo;
import com.hospital.management.hospitalbackend.repo.SalaryRepo;

import jakarta.transaction.Transactional;
import lombok.Data;

@Service
@Transactional
@Data
public class SalaryService {
    
    private final SalaryRepo salaryRepo;
    private final DoctorRepo doctorRepo;

    public SalaryResponse setSalaryForDoctor(Long doctorId, SalaryRequest request) {
        Doctor doctor = doctorRepo.findById(doctorId).orElseThrow(() -> new BusinessException("Doctor not found"));
        
        Salary salary = doctor.getSalary();
        if (salary == null) {
            salary = new Salary();
            salary.setDoctor(doctor);
        } else {
            // If updating an existing salary, ensure the pending amount is paid first
            if (salary.getStatus() != SalaryStatus.PAID) {
                throw new BusinessException("Cannot update salary. Please pay the pending amount first.");
            }
        }
        
        salary.setSalary(request.getSalary());
        salary.setBaseSalary(request.getSalary());
        salary.setStartDate(parseDate(request.getStartDate()));
        salary.setEndDate(parseDate(request.getEndDate()));
        salary.setStatus(SalaryStatus.PENDING);
        salary.setTransactionId(null);
        
        Salary savedSalary = salaryRepo.save(salary);
        doctor.setSalary(savedSalary);
        doctorRepo.save(doctor);
        
        return mapToResponse(savedSalary);
    }

    public SalaryResponse paySalary(Long doctorId) {
        Doctor doctor = doctorRepo.findById(doctorId).orElseThrow(() -> new BusinessException("Doctor not found"));
        Salary salary = doctor.getSalary();
        
        if (salary == null) {
            throw new BusinessException("No salary found for this doctor");
        }
        
        checkAndUpdateBillingCycle(salary);
        
        if (salary.getStatus() == SalaryStatus.PAID) {
            throw new BusinessException("Salary is already paid");
        }
        
        salary.setStatus(SalaryStatus.PAID);
        salary.setTransactionId(UUID.randomUUID().toString());
        
        return mapToResponse(salaryRepo.save(salary));
    }

    public SalaryResponse getSalaryByDoctorId(Long doctorId) {
        Doctor doctor = doctorRepo.findById(doctorId).orElseThrow(() -> new BusinessException("Doctor not found"));
        if (doctor.getSalary() == null) {
            throw new BusinessException("No salary found for this doctor");
        }
        checkAndUpdateBillingCycle(doctor.getSalary());
        return mapToResponse(doctor.getSalary());
    }

    public List<SalaryResponse> getAllSalaries() {
        List<Salary> salaries = salaryRepo.findAll();
        for (Salary s : salaries) {
            checkAndUpdateBillingCycle(s);
        }
        return salaries.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private void checkAndUpdateBillingCycle(Salary salary) {
        if (salary == null || salary.getEndDate() == null) return;
        
        LocalDate today = LocalDate.now();
        boolean updated = false;
        
        while (today.isAfter(salary.getEndDate())) {
            LocalDate newStartDate = salary.getEndDate().plusDays(1);
            LocalDate newEndDate = newStartDate.plusMonths(1);
            
            Double base = salary.getBaseSalary() != null ? salary.getBaseSalary() : salary.getSalary();
            if (salary.getBaseSalary() == null) {
                salary.setBaseSalary(base);
            }
            
            if (salary.getStatus() != SalaryStatus.PAID) {
                salary.setSalary(salary.getSalary() + base);
            } else {
                salary.setSalary(base);
            }
            
            salary.setStatus(SalaryStatus.PENDING);
            salary.setTransactionId(null);
            salary.setStartDate(newStartDate);
            salary.setEndDate(newEndDate);
            
            updated = true;
        }
        
        if (updated) {
            salaryRepo.save(salary);
        }
    }

    private SalaryResponse mapToResponse(Salary salary) {
        SalaryResponse res = new SalaryResponse();
        res.setId(salary.getId());
        res.setDoctorId(salary.getDoctor().getId());
        res.setDoctorName(salary.getDoctor().getName());
        res.setSalary(salary.getSalary());
        res.setStartDate(salary.getStartDate());
        res.setEndDate(salary.getEndDate());
        res.setStatus(salary.getStatus());
        res.setTransactionId(salary.getTransactionId());
        return res;
    }

    private LocalDate parseDate(String dateStr) {
        try {
            return LocalDate.parse(dateStr);
        } catch (Exception e) {
            return LocalDate.parse(dateStr, DateTimeFormatter.ofPattern("dd-MM-yyyy"));
        }
    }
}
