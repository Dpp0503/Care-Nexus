package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Insurance.InsuranceRequest;
import com.hospital.management.hospitalbackend.dto.Insurance.InsuranceResponse;
import com.hospital.management.hospitalbackend.model.Insurance;
import com.hospital.management.hospitalbackend.repo.InsuranceRepo;
import com.hospital.management.hospitalbackend.repo.PatientRepo;

import jakarta.transaction.Transactional;
import lombok.Data;

@Service
@Transactional
@Data
public class InsuranceService {
    private final InsuranceRepo insuranceRepo;
    private final PatientRepo patientRepo;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @jakarta.annotation.PostConstruct
    public void fixConstraint() {
        try {
            jdbcTemplate.execute("ALTER TABLE insurance DROP CONSTRAINT IF EXISTS insurance_status_check");
            System.out.println("Successfully dropped outdated constraint!");
        } catch (Exception e) {
            System.out.println("Constraint drop skipped or not needed: " + e.getMessage());
        }
    }

    public InsuranceResponse addInsurance(InsuranceRequest insuranceRequest)
    {
        System.out.println(insuranceRequest);
        if(insuranceRepo.findByPolicyNumberAndProvider(insuranceRequest.getPolicyNumber(), insuranceRequest.getProvider()).isPresent())
        {
            throw new BusinessException("Insurance already exists");
        }
        Insurance insurance = new Insurance();
        insurance.setPolicyNumber(insuranceRequest.getPolicyNumber());
        insurance.setProvider(insuranceRequest.getProvider());
        insurance.setCoverage(insuranceRequest.getCoverage());
        insurance.setStartDate(parseDate(insuranceRequest.getStartDate()));
        insurance.setEndDate(parseDate(insuranceRequest.getEndDate()));
        insurance.setTotalClaimed(0.0);
        insurance.setCreatedAt(LocalDate.now());
        insurance.setUpdatedAt(LocalDate.now());
        insurance.setStatus(insuranceRequest.getStatus());
        insurance.setPatient(patientRepo.findById(insuranceRequest.getPatientId()).orElseThrow(() -> new BusinessException("Patient not found")));
        return mapToResponse(insuranceRepo.save(insurance));
    }

    public InsuranceResponse updateInsurance(Long id, InsuranceRequest insuranceRequest)
    {
        Insurance insurance = insuranceRepo.findById(id).orElseThrow(() -> new BusinessException("Insurance not found"));
        insurance.setPolicyNumber(insuranceRequest.getPolicyNumber());
        insurance.setProvider(insuranceRequest.getProvider());
        insurance.setCoverage(insuranceRequest.getCoverage());
        insurance.setStartDate(parseDate(insuranceRequest.getStartDate()));
        insurance.setEndDate(parseDate(insuranceRequest.getEndDate()));
        insurance.setTotalClaimed(0.0);
        insurance.setStatus(insuranceRequest.getStatus());
        insurance.setUpdatedAt(LocalDate.now());
        insurance.setPatient(patientRepo.findById(insuranceRequest.getPatientId()).orElseThrow(() -> new BusinessException("Patient not found")));
        return mapToResponse(insuranceRepo.save(insurance));
    }

    public InsuranceResponse getInsuranceById(Long id)
    {
        Insurance insurance = insuranceRepo.findById(id).orElseThrow(() -> new BusinessException("Insurance not found"));
        checkAndExpireInsurance(insurance);
        return mapToResponse(insurance);
    }

    public List<InsuranceResponse> getAllInsurance()
    {
        List<Insurance> insurances = insuranceRepo.findAll();
        for (Insurance insurance : insurances) {
            checkAndExpireInsurance(insurance);
        }
        return insurances.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public InsuranceResponse getPatientInsurance( Long patientId)
    {
        Insurance insurance = insuranceRepo.findByPatientId(patientId).orElseThrow(() -> new BusinessException("No Insurance associate with the patient"));
        checkAndExpireInsurance(insurance);
        return mapToResponse(insurance);
    }

    public void deleteInsurance(Long id)
    {
        Insurance insurance = insuranceRepo.findById(id).orElseThrow(() -> new BusinessException("No insurance found with the given id"));
        if (insurance.getPatient() != null) {
            insurance.getPatient().setInsurance(null);
            patientRepo.save(insurance.getPatient());
        }
        insuranceRepo.delete(insurance);
    }

    private InsuranceResponse mapToResponse(Insurance insurance)
    {
        InsuranceResponse response = new InsuranceResponse();
        response.setId(insurance.getId());
        response.setPolicyNumber(insurance.getPolicyNumber());
        response.setProvider(insurance.getProvider());
        response.setCoverage(insurance.getCoverage());
        response.setStartDate(insurance.getStartDate());
        response.setEndDate(insurance.getEndDate());
        response.setStatus(insurance.getStatus());
        response.setTotalClaimed(insurance.getTotalClaimed());
        if (insurance.getPatient() != null) {
            response.setPatientId(insurance.getPatient().getId());
            response.setPatientName(insurance.getPatient().getFirstName() + " " + insurance.getPatient().getLastName());
            if (insurance.getPatient().getUser() != null) {
                response.setPatientEmail(insurance.getPatient().getUser().getUsername()); // Assuming username is email
            }
        }
        return response;
    }

    private void checkAndExpireInsurance(Insurance insurance) {
        if (insurance.getStatus() == com.hospital.management.hospitalbackend.model.Enum.Status.InsuranceStatus.ACTIVE 
            && insurance.getEndDate() != null 
            && insurance.getEndDate().isBefore(LocalDate.now())) {
            insurance.setStatus(com.hospital.management.hospitalbackend.model.Enum.Status.InsuranceStatus.INACTIVE);
            insuranceRepo.save(insurance);
        }
    }

     private LocalDate parseDate(String dateStr) {
        try {
            return LocalDate.parse(dateStr);
        } catch (Exception e) {
            return LocalDate.parse(dateStr, java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy"));
        }
    } 
}
