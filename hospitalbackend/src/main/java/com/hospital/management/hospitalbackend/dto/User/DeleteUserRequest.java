package com.hospital.management.hospitalbackend.dto.User;

import jakarta.validation.constraints.*;


import lombok.Data;

@Data
public class DeleteUserRequest {
    @NotBlank(message = "username is required")
    private String username;
}
