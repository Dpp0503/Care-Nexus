package com.hospital.management.hospitalbackend.dto.Login;

import lombok.Data;

@Data
public class LoginResponse {
    Long userId;
    String token;
}
