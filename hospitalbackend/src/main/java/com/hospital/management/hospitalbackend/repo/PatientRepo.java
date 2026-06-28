package com.hospital.management.hospitalbackend.repo;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.hospital.management.hospitalbackend.model.Patient;

public interface PatientRepo extends JpaRepository<Patient, Long> {
    
    @Query("SELECT p FROM Patient p WHERE LOWER(p.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.phoneNumber) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Patient> searchPatients(@Param("keyword") String keyword);
    
}
