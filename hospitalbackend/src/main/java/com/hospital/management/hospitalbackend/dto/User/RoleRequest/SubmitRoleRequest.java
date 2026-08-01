package com.hospital.management.hospitalbackend.dto.User.RoleRequest;

import jakarta.validation.constraints.*;


import com.hospital.management.hospitalbackend.model.Enum.RoleType;
import lombok.Data;

@Data
public class SubmitRoleRequest {
    private RoleType requestedRole;
    @NotBlank(message = "message is required")
    private String message;
}
