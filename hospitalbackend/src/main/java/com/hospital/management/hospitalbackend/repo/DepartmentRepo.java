package com.hospital.management.hospitalbackend.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.management.hospitalbackend.model.Department;

public interface DepartmentRepo extends JpaRepository<Department, Long> {
    
}
