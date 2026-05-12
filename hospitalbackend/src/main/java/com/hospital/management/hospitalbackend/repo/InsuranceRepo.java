package com.hospital.management.hospitalbackend.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.management.hospitalbackend.model.Insurance;

public interface InsuranceRepo extends JpaRepository<Insurance, Long> {

    Optional<Insurance> findByPolicyNumberAndProvider(String policyNumber, String provider);
    Optional<Insurance> findByPatientId(Long patientId);
    
}
