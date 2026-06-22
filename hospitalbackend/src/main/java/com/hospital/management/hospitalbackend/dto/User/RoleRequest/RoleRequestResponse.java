package com.hospital.management.hospitalbackend.dto.User.RoleRequest;

import java.time.LocalDateTime;

import com.hospital.management.hospitalbackend.model.Enum.RoleRequestStatus;
import com.hospital.management.hospitalbackend.model.Enum.RoleType;

import lombok.Data;

@Data
public class RoleRequestResponse {
    private Long id;
    private String username;
    private RoleType requestedRole;
    private RoleRequestStatus status;
    private String message;
    private LocalDateTime createdAt;
}
