package com.hospital.management.hospitalbackend.dto.User.RoleRequest;

import com.hospital.management.hospitalbackend.model.Enum.RoleRequestStatus;
import lombok.Data;

@Data
public class ReviewRoleRequest {
    private Long requestId;
    private RoleRequestStatus status; // Usually APPROVED or REJECTED
}
