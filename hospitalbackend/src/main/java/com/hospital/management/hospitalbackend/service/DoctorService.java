package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Doctor.DoctorRequest;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.model.Doctor;
import com.hospital.management.hospitalbackend.model.Department;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.model.Enum.RoleType;
import com.hospital.management.hospitalbackend.repo.DoctorRepo;
import com.hospital.management.hospitalbackend.repo.DepartmentRepo;
import com.hospital.management.hospitalbackend.repo.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.Data;

@Service
@Transactional
@Data
public class DoctorService {
    
    private final DoctorRepo doctorRepo;
    private final UsersRepo usersRepo;
    private final DepartmentRepo departmentRepo;

    public DoctorResponse getDoctorById(String id){
       try {
         Doctor doctor = doctorRepo.findById(Long.parseLong(id)).orElseThrow(() -> new BusinessException("Doctor not found"));
         DoctorResponse response = new DoctorResponse();
         response.setId(doctor.getId());
         response.setName(doctor.getName());
         response.setSpecialization(doctor.getSpecialization());
         response.setQualification(doctor.getQualification());
         response.setConsultationFee(doctor.getConsultationFee());
         response.setBio(doctor.getBio());
         response.setDepartments(doctor.getDepartments());
         response.setIsActive(doctor.getUser().getIsActive());
         return response; 
       } catch (Exception e) {
        return new DoctorResponse();
    }
    }

    public DoctorResponse updateDoctor(String id, DoctorRequest request){
        try {
            Doctor doctor = doctorRepo.findById(Long.parseLong(id)).orElse(null);
            if(doctor == null){
                doctor = new Doctor();
                Users user = usersRepo.findById(Long.parseLong(id)).orElseThrow(() -> new BusinessException("User not found"));
                doctor.setUser(user);
            }
            doctor.setName(request.getName());
            doctor.setSpecialization(request.getSpecialization());
            doctor.setQualification(request.getQualification());
            doctor.setConsultationFee(request.getConsultationFee());
            doctor.setBio(request.getBio());
            doctorRepo.save(doctor);
            DoctorResponse response = new DoctorResponse();
            response.setId(doctor.getId());
            response.setName(doctor.getName());
            response.setSpecialization(doctor.getSpecialization());
            response.setQualification(doctor.getQualification());
            response.setConsultationFee(doctor.getConsultationFee());
            response.setBio(doctor.getBio());
            response.setDepartments(doctor.getDepartments());
            response.setIsActive(doctor.getUser().getIsActive());
            return response;
        } catch (Exception e) {
            return new DoctorResponse();
        }
    }

    public int deleteDoctor(String id){
       try {
         Doctor doctor = doctorRepo.findById(Long.parseLong(id)).orElseThrow(() -> new BusinessException("Doctor not found"));
         
         // Break Department bidirectional links to prevent "transient instance" errors during flush
         if (doctor.getHeadDepartment() != null) {
             Department dept = doctor.getHeadDepartment();
             dept.setHeadDoctor(null);
             departmentRepo.save(dept);
         }
         
         if (doctor.getDepartments() != null) {
             for (Department dept : doctor.getDepartments()) {
                 dept.getDoctors().remove(doctor);
             }
             departmentRepo.saveAll(doctor.getDepartments());
             doctor.getDepartments().clear();
         }
         
         Users user = usersRepo.findById(Long.parseLong(id)).orElseThrow(() -> new BusinessException("User not found"));
         user.setDoctor(null);
         user.getRoles().clear();
         user.getRoles().add(RoleType.NONE);
         usersRepo.save(user);
         
         doctorRepo.delete(doctor);
         return 1;
       } catch (Exception e) {
         e.printStackTrace();
         return 0;
       }
    }

    public java.util.List<DoctorResponse> searchDoctors(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return new java.util.ArrayList<>();
        }
        java.util.List<Doctor> doctors = doctorRepo.searchDoctors(keyword);
        java.util.List<DoctorResponse> responseList = new java.util.ArrayList<>();
        for (Doctor doctor : doctors) {
            DoctorResponse response = new DoctorResponse();
            response.setId(doctor.getId());
            response.setName(doctor.getName());
            response.setSpecialization(doctor.getSpecialization());
            response.setQualification(doctor.getQualification());
            response.setConsultationFee(doctor.getConsultationFee());
            response.setBio(doctor.getBio());
            response.setDepartments(doctor.getDepartments());
            if (doctor.getUser() != null) {
                response.setIsActive(doctor.getUser().getIsActive());
            } else {
                response.setIsActive(false);
            }
            responseList.add(response);
        }
        return responseList;
    }
}
