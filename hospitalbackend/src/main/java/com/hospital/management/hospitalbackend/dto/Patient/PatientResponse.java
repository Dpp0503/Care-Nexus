package com.hospital.management.hospitalbackend.dto.Patient;

import java.time.LocalDate;

import com.hospital.management.hospitalbackend.model.Enum.BloodGroup;
import com.hospital.management.hospitalbackend.model.Enum.Gender;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PatientResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String address; 
    private LocalDate dateOfBirth; 
    private Gender gender; 
    private BloodGroup bloodGroup; 
    private String allergies; 
    private String medicalHistory; 
    private String medications; 
    private String surgeries; 
    private String familyHistory; 
    private Boolean isActive;
}
