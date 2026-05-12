package com.hospital.management.hospitalbackend.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.management.hospitalbackend.model.Doctor;

public interface DoctorRepo extends JpaRepository<Doctor, Long> {
    
}
