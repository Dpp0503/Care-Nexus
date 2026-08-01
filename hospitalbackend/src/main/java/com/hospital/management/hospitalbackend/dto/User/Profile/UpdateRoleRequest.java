package com.hospital.management.hospitalbackend.dto.User.Profile;

import jakarta.validation.constraints.*;


import com.hospital.management.hospitalbackend.model.Enum.RoleType;

import lombok.Data;

@Data
public class UpdateRoleRequest {
    @NotBlank(message = "username is required")
    String username;
    RoleType role;
}
