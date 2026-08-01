package com.hospital.management.hospitalbackend.controller;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hospital.management.hospitalbackend.dto.Login.LoginRequest;
import com.hospital.management.hospitalbackend.dto.Login.LoginResponse;
import com.hospital.management.hospitalbackend.dto.SignUp.SignUpRequest;
import com.hospital.management.hospitalbackend.dto.SignUp.SignUpResponse;
import com.hospital.management.hospitalbackend.service.AuthService;

import lombok.Data;

@RequestMapping("/auth")
@RestController
@Data
public class AuthController {
    

    private final AuthService auth;
    

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(auth.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<SignUpResponse> register(@Valid @RequestBody SignUpRequest request) {
        return ResponseEntity.ok(auth.signUp(request));
    }


}
