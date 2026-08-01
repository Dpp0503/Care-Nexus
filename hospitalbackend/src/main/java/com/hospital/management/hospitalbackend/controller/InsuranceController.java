package com.hospital.management.hospitalbackend.controller;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hospital.management.hospitalbackend.dto.Insurance.InsuranceRequest;
import com.hospital.management.hospitalbackend.service.InsuranceService;

import lombok.Data;

@Data
@RequestMapping("/insurance")
@RestController
public class InsuranceController {
    
    private final InsuranceService insuranceService;

    @PostMapping("/add")
    public ResponseEntity<?> addInsurnace(@Valid @RequestBody InsuranceRequest insuranceRequest)
    {
        return ResponseEntity.ok(insuranceService.addInsurance(insuranceRequest));
    }

    @PostMapping("/update/{id}")
    public ResponseEntity<?> updateInsurance(@PathVariable Long id,@Valid @RequestBody InsuranceRequest insuranceRequest)
    {
        return ResponseEntity.ok(insuranceService.updateInsurance(id, insuranceRequest));
    }

    @GetMapping("/get-insurance/{id}")
    public ResponseEntity<?> getInsuranceById(@PathVariable Long id)
    {
        return ResponseEntity.ok(insuranceService.getInsuranceById(id));
    }

    @GetMapping("/get-all-insurances")
    public ResponseEntity<?> getAllInsurances()
    {
        return ResponseEntity.ok(insuranceService.getAllInsurance());
    }

    @GetMapping("/get-insurance-by-patient/{patientId}")
    public ResponseEntity<?> getInsuranceByPatient(@PathVariable Long patientId)
    {
        return ResponseEntity.ok(insuranceService.getPatientInsurance(patientId));
    }

    @DeleteMapping("/delete-insurance/{id}")
    public ResponseEntity<?> deleteInsurance(@PathVariable Long id)
    {
        insuranceService.deleteInsurance(id);
        return ResponseEntity.ok("Insurance deleted successfully");
    }

    @GetMapping("/fix-db")
    public ResponseEntity<?> fixDb() {
        insuranceService.fixConstraint();
        return ResponseEntity.ok("Constraint dropped (or attempted)!");
    }
}
