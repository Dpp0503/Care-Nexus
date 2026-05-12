package com.hospital.management.hospitalbackend.service;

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

    public InsuranceResponse addInsurance(InsuranceRequest insuranceRequest)
    {
        System.out.println(insuranceRequest);
        if(insuranceRepo.findByPolicyNumberAndProvider(insuranceRequest.getPolicyNumber(), insuranceRequest.getProvider()).isPresent())
        {
            throw new RuntimeException("Insurance already exists");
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
        insurance.setPatient(patientRepo.findById(insuranceRequest.getPatientId()).orElseThrow(() -> new RuntimeException("Patient not found")));
        return mapToResponse(insuranceRepo.save(insurance));
    }

    public InsuranceResponse updateInsurance(Long id, InsuranceRequest insuranceRequest)
    {
        Insurance insurance = insuranceRepo.findById(id).orElseThrow(() -> new RuntimeException("Insurance not found"));
        insurance.setPolicyNumber(insuranceRequest.getPolicyNumber());
        insurance.setProvider(insuranceRequest.getProvider());
        insurance.setCoverage(insuranceRequest.getCoverage());
        insurance.setStartDate(parseDate(insuranceRequest.getStartDate()));
        insurance.setEndDate(parseDate(insuranceRequest.getEndDate()));
        insurance.setTotalClaimed(0.0);
        insurance.setStatus(insuranceRequest.getStatus());
        insurance.setUpdatedAt(LocalDate.now());
        insurance.setPatient(patientRepo.findById(insuranceRequest.getPatientId()).orElseThrow(() -> new RuntimeException("Patient not found")));
        return mapToResponse(insuranceRepo.save(insurance));
    }

    public InsuranceResponse getInsuranceById(Long id)
    {
        Insurance insurance = insuranceRepo.findById(id).orElseThrow(() -> new RuntimeException("Insurance not found"));
        return mapToResponse(insurance);
    }

    public List<InsuranceResponse> getAllInsurance()
    {
        List<Insurance> insurances = insuranceRepo.findAll();
        return insurances.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public InsuranceResponse getPatientInsurance( Long patientId)
    {
        Insurance insurance = insuranceRepo.findByPatientId(patientId).orElseThrow(() -> new RuntimeException("No Insurance associate with the patient"));
        return mapToResponse(insurance);
    }

    public void deleteInsurance(Long id)
    {
        Insurance insurance = insuranceRepo.findById(id).orElseThrow(() -> new RuntimeException("No insurance found with the given id"));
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
        response.setPatientId(insurance.getPatient().getId());
        return response;
    }

     private LocalDate parseDate(String dateStr) {
        try {
            return LocalDate.parse(dateStr);
        } catch (Exception e) {
            return LocalDate.parse(dateStr, java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy"));
        }
    } 
}