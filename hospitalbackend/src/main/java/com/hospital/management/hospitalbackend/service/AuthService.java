package com.hospital.management.hospitalbackend.service;

import java.util.Set;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

import com.hospital.management.hospitalbackend.configuration.Security.JWTTokenGenerationService;
import com.hospital.management.hospitalbackend.dto.Login.LoginRequest;
import com.hospital.management.hospitalbackend.dto.Login.LoginResponse;
import com.hospital.management.hospitalbackend.dto.SignUp.SignUpRequest;
import com.hospital.management.hospitalbackend.dto.SignUp.SignUpResponse;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.model.Enum.RoleType;
import com.hospital.management.hospitalbackend.model.Patient;
import com.hospital.management.hospitalbackend.repo.PatientRepo;
import com.hospital.management.hospitalbackend.repo.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.Data;

@Service
@Data
@Transactional
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final JWTTokenGenerationService jwtTokenGenerationService;
    private final UsersRepo userRepo;
    private final PasswordEncoder passwordEncoder;
    private final PatientRepo patientRepo;

    public LoginResponse login(@RequestBody LoginRequest request){
        Authentication auth = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));
        Users u = (Users) auth.getPrincipal();
        LoginResponse response = new LoginResponse();
        response.setUserId(u.getId());
        response.setToken(jwtTokenGenerationService.generateToken(u));
        response.setRoles(u.getRoles());
        return response;
    }

    public SignUpResponse signUp(@RequestBody SignUpRequest request){
        SignUpResponse response = new SignUpResponse();

        if(userRepo.findByUsername(request.getUsername()).isPresent()){
            response.setUserId(null);
            response.setUsername(null);
            return response;
        }
        Users user = new Users();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        Set<RoleType> userRoles = Set.of(RoleType.PATIENT);
        user.setRoles(userRoles);
        user.setIsActive(true);
        Users savedUser = userRepo.save(user);

        response.setUserId(savedUser.getId());
        response.setUsername(savedUser.getUsername());
        return response;
    }
}
