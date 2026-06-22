package com.hospital.management.hospitalbackend.dto.Login;

import lombok.Data;

import java.util.Set;

import com.hospital.management.hospitalbackend.model.Enum.RoleType;

@Data
public class LoginResponse {
    Long userId;
    String token;
    Set<RoleType> roles;
}
