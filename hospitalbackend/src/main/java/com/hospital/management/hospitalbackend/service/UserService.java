package com.hospital.management.hospitalbackend.service;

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
        user.get().setIsActive(request.isActive());
        usersRepo.save(user.get());
    }

    public void updatePassword(String UserId, UpdateProfilePasswordRequest request){
        System.out.println("Updating password: "+request);
        Users user = usersRepo.findById(Long.parseLong(UserId)).orElseThrow(() -> new RuntimeException("User not found"));
        String oldPass = user.getPassword();
        if(passwordEncoder.matches(request.getOldPassword(), oldPass)){
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            usersRepo.save(user);
        }
        else{
            throw new RuntimeException("Invalid old password");
        }
    }


}
