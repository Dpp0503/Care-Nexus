package com.hospital.management.hospitalbackend.dto.SignUp;

import jakarta.validation.constraints.*;


import java.util.Set;

import com.hospital.management.hospitalbackend.model.Enum.RoleType;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
    
import lombok.Data;

@Data
public class SignUpRequest {
    @NotBlank(message = "Username/Email is required")
    @Email(message = "Username must be a valid email format")
    @Size(max = 100, message = "Username must not exceed 100 characters")
    @NotBlank(message = "username is required")
    String username;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 50, message = "Password must be between 8 and 50 characters")
    @NotBlank(message = "password is required")
    String password;

    @NotNull(message = "Roles must be specified")
    @Size(min = 1, message = "At least one role must be provided")
    Set<RoleType> role;
}
