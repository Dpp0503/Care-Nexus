package com.hospital.management.hospitalbackend.repo;

import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.hospital.management.hospitalbackend.model.Users;

public interface UsersRepo extends JpaRepository<Users, Long>{
    
    @Query("SELECT u FROM Users u WHERE LOWER(u.username) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Users> searchUsers(@Param("keyword") String keyword);
    
    Optional<Users> findByUsername(String username);
    Optional<Users> findById(Long id);


    void deleteByUsername(String username);

}
