package com.hospital.management.hospitalbackend.dto.User.RoleRequest;

import jakarta.validation.constraints.*;


import com.hospital.management.hospitalbackend.model.Enum.RoleRequestStatus;
import lombok.Data;

@Data
public class ReviewRoleRequest {
    @NotNull(message = "requestId is required")
    @Min(value = 0, message = "requestId cannot be negative")
    private Long requestId;
    private RoleRequestStatus status; // Usually APPROVED or REJECTED
}
