package com.hospital.management.hospitalbackend.dto.User.RoleRequest;

import com.hospital.management.hospitalbackend.model.Enum.RoleType;
import lombok.Data;

@Data
public class SubmitRoleRequest {
    private RoleType requestedRole;
    private String message;
}
