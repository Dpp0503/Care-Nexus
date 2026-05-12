package com.hospital.management.hospitalbackend.service;


import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Patient.PatientRequest;
import com.hospital.management.hospitalbackend.dto.Patient.PatientResponse;
import com.hospital.management.hospitalbackend.model.Patient;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.model.Enum.RoleType;
import com.hospital.management.hospitalbackend.repo.PatientRepo;
import com.hospital.management.hospitalbackend.repo.UsersRepo;

import jakarta.transaction.Transactional;

import lombok.Data;

@Service
@Data
@Transactional
public class PatientService {
    private final PatientRepo patientRepo;
    private final UsersRepo usersRepo;

    public PatientResponse getPatientById(String id){
        Patient patient = patientRepo.findById(Long.parseLong(id)).orElseThrow(() -> new RuntimeException("Patient not found"));
        PatientResponse response = new PatientResponse();
        response.setFirstName(patient.getFirstName());
        response.setLastName(patient.getLastName());
        response.setPhoneNumber(patient.getPhoneNumber());
        response.setAddress(patient.getAddress());
        response.setGender(patient.getGender());
        response.setDateOfBirth(patient.getDateOfBirth());
        response.setBloodGroup(patient.getBloodGroup());
        response.setAllergies(patient.getAllergies());
        response.setMedicalHistory(patient.getMedicalHistory());
        response.setMedications(patient.getMedications());
        response.setSurgeries(patient.getSurgeries());
        response.setFamilyHistory(patient.getFamilyHistory());
        return response;
    }

    public void updatePatient(String id, PatientRequest request){
        Long userId = Long.parseLong(id);
        Patient patient = patientRepo.findById(userId).orElse(null);
        
        if(patient == null){
            patient = new Patient();
            Users user = usersRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
            patient.setUser(user);
        }

        patient.setFirstName(request.getFirstName());
        patient.setLastName(request.getLastName());
        patient.setPhoneNumber(request.getPhoneNumber());
        patient.setAddress(request.getAddress());
        patient.setGender(request.getGender());
        patient.setDateOfBirth(request.getDateOfBirth());
        patient.setBloodGroup(request.getBloodGroup());
        patient.setAllergies(request.getAllergies());
        patient.setMedicalHistory(request.getMedicalHistory());
        patient.setMedications(request.getMedications());
        patient.setSurgeries(request.getSurgeries());
        patient.setFamilyHistory(request.getFamilyHistory());
        patientRepo.save(patient);
    }

    public void deletePatient(String id){
        Patient patient = patientRepo.findById(Long.parseLong(id)).orElseThrow(() -> new RuntimeException("Patient not found"));
        Users user = usersRepo.findById(Long.parseLong(id)).orElseThrow(() -> new RuntimeException("User not found"));
        user.setPatient(null);
        user.getRoles().clear();
        user.getRoles().add(RoleType.NONE);
        usersRepo.save(user);
        patientRepo.deleteById(Long.parseLong(id));
    }
}
