package com.hospital.management.hospitalbackend.dto.User.Profile;

import com.hospital.management.hospitalbackend.model.Enum.RoleType;

import lombok.Data;

@Data
public class UpdateRoleRequest {
    String username;
    RoleType role;
}
