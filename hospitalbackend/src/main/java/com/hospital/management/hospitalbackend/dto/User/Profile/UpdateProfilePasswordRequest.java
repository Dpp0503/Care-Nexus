package com.hospital.management.hospitalbackend.dto.User.Profile;

import jakarta.validation.constraints.*;


import lombok.Data;

@Data
public class UpdateProfilePasswordRequest {
    @NotBlank(message = "oldPassword is required")
    String oldPassword;
    @NotBlank(message = "newPassword is required")
    String newPassword;
}
