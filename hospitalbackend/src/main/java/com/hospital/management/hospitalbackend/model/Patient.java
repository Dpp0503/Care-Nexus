package com.hospital.management.hospitalbackend.model;

import java.time.LocalDate;
import java.util.List;

import com.hospital.management.hospitalbackend.model.Enum.BloodGroup;
import com.hospital.management.hospitalbackend.model.Enum.Gender;

import jakarta.persistence.CascadeType;
import com.fasterxml.jackson.annotation.JsonIgnore;


import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@NoArgsConstructor
@Data
@AllArgsConstructor
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @OneToOne
    @MapsId
    @JsonIgnore
    private Users user;

    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String address; 
    private LocalDate dateOfBirth; 

    @Enumerated(EnumType.STRING)
    private Gender gender; 

    @Enumerated(EnumType.STRING)
    private BloodGroup bloodGroup; 

    private String allergies; 
    private String medicalHistory; 
    private String medications; 
    private String surgeries; 
    private String familyHistory; 

    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    private List<Appointment> appointments;

    @OneToOne(mappedBy = "patient", cascade = CascadeType.ALL, orphanRemoval = true)
    private Insurance insurance;

    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    private List<Bill> bills;
}
