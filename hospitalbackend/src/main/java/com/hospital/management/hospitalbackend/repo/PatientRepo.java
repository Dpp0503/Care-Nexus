package com.hospital.management.hospitalbackend.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.management.hospitalbackend.model.Patient;

public interface PatientRepo extends JpaRepository<Patient, Long> {
    
}
