package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.User.Profile.GetProfileResponse;
import com.hospital.management.hospitalbackend.dto.User.Profile.UpdateProfilePasswordRequest;
import com.hospital.management.hospitalbackend.dto.User.Profile.UpdateProfileRequest;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.repo.UsersRepo;

import jakarta.transaction.Transactional;

import lombok.Data;

@Service
@Data
@Transactional
public class UserService {
    
    private final UsersRepo usersRepo;
    private final PasswordEncoder passwordEncoder;
    private final com.hospital.management.hospitalbackend.repo.RoleRequestRepo roleRequestRepo;

    public GetProfileResponse getUserProfile(String UserId){
        Optional<Users> user = usersRepo.findById(Long.parseLong(UserId));
        System.out.println("Getting: "+user.get());
        GetProfileResponse response = new GetProfileResponse();
        response.setUserName(user.get().getUsername());
        response.setActive(user.get().getIsActive());
        response.setRole(user.get().getRoles().toString());
        return response;
    }


    public void updateUserProfile(String UserId, UpdateProfileRequest request){
        System.out.println("Updating: "+request);
        Optional<Users> user = usersRepo.findById(Long.parseLong(UserId));
        user.get().setUsername(request.getUsername());
        usersRepo.save(user.get());
    }

    public void updatePassword(String UserId, UpdateProfilePasswordRequest request){
        System.out.println("Updating password: "+request);
        Users user = usersRepo.findById(Long.parseLong(UserId)).orElseThrow(() -> new BusinessException("User not found"));
        String oldPass = user.getPassword();
        if(passwordEncoder.matches(request.getOldPassword(), oldPass)){
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            usersRepo.save(user);
        }
        else{
            throw new BusinessException("Invalid old password");
        }
    }

    public void submitRoleRequest(String UserId, com.hospital.management.hospitalbackend.dto.User.RoleRequest.SubmitRoleRequest request) {
        Users user = usersRepo.findById(Long.parseLong(UserId)).orElseThrow(() -> new BusinessException("User not found"));
        
        boolean hasPending = roleRequestRepo.findByUser(user).stream()
            .anyMatch(r -> r.getStatus() == com.hospital.management.hospitalbackend.model.Enum.RoleRequestStatus.PENDING);
        if (hasPending) {
            throw new BusinessException("You already have a pending role request.");
        }
        
        com.hospital.management.hospitalbackend.model.RoleRequest roleRequest = new com.hospital.management.hospitalbackend.model.RoleRequest();
        roleRequest.setUser(user);
        roleRequest.setRequestedRole(request.getRequestedRole());
        roleRequest.setMessage(request.getMessage());
        roleRequest.setStatus(com.hospital.management.hospitalbackend.model.Enum.RoleRequestStatus.PENDING);
        roleRequest.setCreatedAt(java.time.LocalDateTime.now());
        
        roleRequestRepo.save(roleRequest);
    }

    public java.util.List<com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse> getMyRoleRequests(String UserId) {
        Users user = usersRepo.findById(Long.parseLong(UserId)).orElseThrow(() -> new BusinessException("User not found"));
        java.util.List<com.hospital.management.hospitalbackend.model.RoleRequest> requests = roleRequestRepo.findByUser(user);
        java.util.List<com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse> response = new java.util.ArrayList<>();
        
        for (com.hospital.management.hospitalbackend.model.RoleRequest req : requests) {
            com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse res = new com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse();
            res.setId(req.getId());
            res.setUsername(req.getUser().getUsername());
            res.setRequestedRole(req.getRequestedRole());
            res.setStatus(req.getStatus());
            res.setMessage(req.getMessage());
            res.setCreatedAt(req.getCreatedAt());
            response.add(res);
        }
        return response;
    }

    public java.util.List<GetProfileResponse> searchUsers(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return new java.util.ArrayList<>();
        }
        java.util.List<Users> users = usersRepo.searchUsers(keyword);
        java.util.List<GetProfileResponse> responseList = new java.util.ArrayList<>();
        for (Users user : users) {
            GetProfileResponse response = new GetProfileResponse();
            response.setUserName(user.getUsername());
            response.setActive(user.getIsActive());
            response.setRole(user.getRoles().toString());
            responseList.add(response);
        }
        return responseList;
    }
}
