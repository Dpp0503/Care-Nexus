package com.hospital.management.hospitalbackend.dto.User.Profile;

import lombok.Data;

@Data
public class ToggleProfileRequest {
    private Long id;
    private boolean isActive;
}
