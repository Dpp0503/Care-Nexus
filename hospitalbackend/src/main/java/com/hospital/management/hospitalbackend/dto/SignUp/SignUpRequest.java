package com.hospital.management.hospitalbackend.dto.SignUp;

import java.util.Set;

import com.hospital.management.hospitalbackend.model.Enum.RoleType;

import lombok.Data;

@Data
public class SignUpRequest {
    String username;
    String password;
    Set<RoleType> role;
}
