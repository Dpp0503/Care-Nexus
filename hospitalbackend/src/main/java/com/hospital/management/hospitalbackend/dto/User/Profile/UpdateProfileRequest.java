package com.hospital.management.hospitalbackend.dto.User.Profile;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String username;
    private boolean isActive;
}
