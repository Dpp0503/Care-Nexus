package com.hospital.management.hospitalbackend.dto.Login;

import jakarta.validation.constraints.*;


import jakarta.validation.constraints.NotBlank;

import lombok.Data;

@Data
public class LoginRequest {
    @NotBlank(message = "Username is required")
    @NotBlank(message = "username is required")
    String username;

    @NotBlank(message = "Password is required")
    @NotBlank(message = "password is required")
    String password;
}
