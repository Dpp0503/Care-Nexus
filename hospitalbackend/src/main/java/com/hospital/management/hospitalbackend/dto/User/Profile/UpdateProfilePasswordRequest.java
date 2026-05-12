package com.hospital.management.hospitalbackend.dto.User.Profile;

import lombok.Data;

@Data
public class UpdateProfilePasswordRequest {
    String oldPassword;
    String newPassword;
}
