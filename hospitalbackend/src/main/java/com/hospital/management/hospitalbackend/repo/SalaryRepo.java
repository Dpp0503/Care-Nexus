package com.hospital.management.hospitalbackend.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.management.hospitalbackend.model.Salary;

public interface SalaryRepo extends JpaRepository<Salary, Long> {
    
}
