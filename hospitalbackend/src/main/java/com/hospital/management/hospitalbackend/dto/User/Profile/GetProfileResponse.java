package com.hospital.management.hospitalbackend.dto.User.Profile;

import lombok.Data;

@Data
public class GetProfileResponse {
    private String userName;
    private boolean isActive;
    private String role;
}
