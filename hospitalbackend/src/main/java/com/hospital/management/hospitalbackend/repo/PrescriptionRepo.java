package com.hospital.management.hospitalbackend.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.management.hospitalbackend.model.Prescription;

public interface PrescriptionRepo extends JpaRepository<Prescription, Long> {
    
}
