package com.hospital.management.hospitalbackend.dto.User.Profile;

import jakarta.validation.constraints.*;


import lombok.Data;

@Data
public class UpdateProfileRequest {
    @NotBlank(message = "username is required")
    private String username;
    private boolean isActive;
}
