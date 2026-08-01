package com.hospital.management.hospitalbackend.dto.User.Profile;

import jakarta.validation.constraints.*;


import lombok.Data;

@Data
public class ToggleProfileRequest {
    @NotNull(message = "id is required")
    @Min(value = 0, message = "id cannot be negative")
    private Long id;
    private boolean isActive;
}
