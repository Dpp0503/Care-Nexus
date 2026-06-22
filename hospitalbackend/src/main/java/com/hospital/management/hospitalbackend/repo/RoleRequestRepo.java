package com.hospital.management.hospitalbackend.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.hospital.management.hospitalbackend.model.RoleRequest;
import com.hospital.management.hospitalbackend.model.Enum.RoleRequestStatus;

import java.util.List;

@Repository
public interface RoleRequestRepo extends JpaRepository<RoleRequest, Long> {
    List<RoleRequest> findByStatus(RoleRequestStatus status);
    List<RoleRequest> findByUser(com.hospital.management.hospitalbackend.model.Users user);
}
