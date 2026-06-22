package com.hospital.management.hospitalbackend.model;

import java.time.LocalDateTime;

import com.hospital.management.hospitalbackend.model.Enum.RoleRequestStatus;
import com.hospital.management.hospitalbackend.model.Enum.RoleType;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoleRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private Users user;

    @Enumerated(EnumType.STRING)
    private RoleType requestedRole;

    @Enumerated(EnumType.STRING)
    private RoleRequestStatus status;

    private String message;

    private LocalDateTime createdAt;
}
