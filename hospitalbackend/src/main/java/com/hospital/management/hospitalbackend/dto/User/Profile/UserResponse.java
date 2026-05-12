package com.hospital.management.hospitalbackend.dto.User.Profile;

import java.util.Set;

import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.dto.Patient.PatientResponse;
import com.hospital.management.hospitalbackend.model.Enum.RoleType;
import lombok.Data;

@Data
public class UserResponse {
    private Long id;
    private String username;
    private Boolean isActive;
    private Set<RoleType> roles;
    private PatientResponse patient;
    private DoctorResponse doctor;
}
