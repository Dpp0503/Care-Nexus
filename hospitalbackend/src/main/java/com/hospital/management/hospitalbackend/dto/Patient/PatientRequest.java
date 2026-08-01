package com.hospital.management.hospitalbackend.dto.Patient;

import jakarta.validation.constraints.*;


import java.time.LocalDate;

import com.hospital.management.hospitalbackend.model.Enum.BloodGroup;
import com.hospital.management.hospitalbackend.model.Enum.Gender;

import lombok.Data;

@Data
public class PatientRequest {
    @NotBlank(message = "firstName is required")
    @Size(max = 50, message = "firstName must not exceed 50 characters")
    private String firstName;
    
    @NotBlank(message = "lastName is required")
    @Size(max = 50, message = "lastName must not exceed 50 characters")
    private String lastName;
    
    @NotBlank(message = "phoneNumber is required")
    @Pattern(regexp = "^\\+?[0-9. ()-]{7,25}$", message = "Phone number is invalid")
    private String phoneNumber;
    
    @NotBlank(message = "address is required")
    @Size(max = 255, message = "address must not exceed 255 characters")
    private String address;
    @NotNull(message = "dateOfBirth is required")
    @Past(message = "dateOfBirth must be in the past")
    private LocalDate dateOfBirth;
    private Gender gender; 
    private BloodGroup bloodGroup; 
    @Size(max = 1000, message = "allergies must not exceed 1000 characters")
    private String allergies; 
    
    @Size(max = 1000, message = "medicalHistory must not exceed 1000 characters")
    private String medicalHistory; 
    
    @Size(max = 1000, message = "medications must not exceed 1000 characters")
    private String medications; 
    
    @Size(max = 1000, message = "surgeries must not exceed 1000 characters")
    private String surgeries; 
    
    @Size(max = 1000, message = "familyHistory must not exceed 1000 characters")
    private String familyHistory;
}
