package com.hospital.management.hospitalbackend.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.management.hospitalbackend.model.Users;

public interface UsersRepo extends JpaRepository<Users, Long>{
    
    Optional<Users> findByUsername(String username);
    Optional<Users> findById(Long id);


    void deleteByUsername(String username);

}
