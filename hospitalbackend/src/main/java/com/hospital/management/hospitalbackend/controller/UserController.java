package com.hospital.management.hospitalbackend.controller;

import jakarta.validation.Valid;



import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hospital.management.hospitalbackend.dto.User.Profile.GetProfileResponse;
import com.hospital.management.hospitalbackend.dto.User.Profile.UpdateProfilePasswordRequest;
import com.hospital.management.hospitalbackend.dto.User.Profile.UpdateProfileRequest;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.repo.UsersRepo;
import com.hospital.management.hospitalbackend.service.DepartmentService;
import com.hospital.management.hospitalbackend.service.UserService;
import com.hospital.management.hospitalbackend.service.PatientService;

import lombok.Data;

@RequestMapping("/user")
@RestController
@Data
public class UserController {

    private final UsersRepo usersRepo;
    private final PasswordEncoder passwordEncoder;
    private final UserService userService;
    private final DepartmentService departmentService;
    private final PatientService patientService;
    
    @GetMapping("/get-profile")
    public ResponseEntity<GetProfileResponse> getUserProfile(Authentication authentication){
        System.out.println("Getting user profile");
         Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(userService.getUserProfile(user.getId().toString()));
    }

    @PostMapping("/update-profile")
    public ResponseEntity<?> updateProfile(Authentication authentication, @Valid @RequestBody UpdateProfileRequest request){
        System.out.println("Request: "+request);
        System.out.println("Updating user profile");
         Users user = (Users) authentication.getPrincipal();
        userService.updateUserProfile(user.getId().toString(), request);
        return ResponseEntity.ok("Profile updated successfully");
    }

    @PostMapping("/update-password")
    public ResponseEntity<?> updatePassword(Authentication authentication, @Valid @RequestBody UpdateProfilePasswordRequest request){
       Users user = (Users) authentication.getPrincipal();
       userService.updatePassword(user.getId().toString(), request);
       return ResponseEntity.ok("Password updated successfully");

    }

    @PostMapping("/submit-role-request")
    public ResponseEntity<?> submitRoleRequest(Authentication authentication, @Valid @RequestBody com.hospital.management.hospitalbackend.dto.User.RoleRequest.SubmitRoleRequest request){
        Users user = (Users) authentication.getPrincipal();
        userService.submitRoleRequest(user.getId().toString(), request);
        return ResponseEntity.ok("Role request submitted successfully");
    }
    @GetMapping("/my-role-requests")
    public ResponseEntity<java.util.List<com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse>> getMyRoleRequests(Authentication authentication){
        Users user = (Users) authentication.getPrincipal();
        return ResponseEntity.ok(userService.getMyRoleRequests(user.getId().toString()));
    }
}
