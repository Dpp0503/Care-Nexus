package com.hospital.management.hospitalbackend.service;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Doctor.DoctorRequest;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.model.Doctor;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.model.Enum.RoleType;
import com.hospital.management.hospitalbackend.repo.DoctorRepo;
import com.hospital.management.hospitalbackend.repo.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.Data;

@Service
@Transactional
@Data
public class DoctorService {
    
    private final DoctorRepo doctorRepo;
    private final UsersRepo usersRepo;

    public DoctorResponse getDoctorById(String id){
        Doctor doctor = doctorRepo.findById(Long.parseLong(id)).orElseThrow(() -> new RuntimeException("Doctor not found"));
        DoctorResponse response = new DoctorResponse();
        response.setName(doctor.getName());
        response.setSpecialization(doctor.getSpecialization());
        response.setQualification(doctor.getQualification());
        response.setConsultationFee(doctor.getConsultationFee());
        return response; 
    }

    public void updateDoctor(String id, DoctorRequest request){
        Doctor doctor = doctorRepo.findById(Long.parseLong(id)).orElse(null);
        if(doctor == null){
            doctor = new Doctor();
            Users user = usersRepo.findById(Long.parseLong(id)).orElseThrow(() -> new RuntimeException("User not found"));
            doctor.setUser(user);
        }
        doctor.setName(request.getName());
        doctor.setSpecialization(request.getSpecialization());
        doctor.setQualification(request.getQualification());
        doctor.setConsultationFee(request.getConsultationFee());
        doctorRepo.save(doctor);
    }

    public void deleteDoctor(String id){
        Doctor doctor = doctorRepo.findById(Long.parseLong(id)).orElseThrow(() -> new RuntimeException("Doctor not found"));
        Users user = usersRepo.findById(Long.parseLong(id)).orElseThrow(() -> new RuntimeException("User not found"));
        user.setDoctor(null);
        user.getRoles().clear();
        user.getRoles().add(RoleType.NONE);
        usersRepo.save(user);
        doctorRepo.delete(doctor);
    }
}
