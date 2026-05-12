package com.hospital.management.hospitalbackend.model;

import java.time.LocalDateTime;

import com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@NoArgsConstructor
@AllArgsConstructor
public class Bill {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    private Patient patient;

    @OneToOne
    private Appointment appointment;

    private Double amount;

    @Enumerated(EnumType.STRING)
    private BillStatus status;

    private String transactionId;
    
    private String paymentId;

    private LocalDateTime paymentDate;
}
