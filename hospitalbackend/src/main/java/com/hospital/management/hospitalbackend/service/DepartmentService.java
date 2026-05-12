package com.hospital.management.hospitalbackend.service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Department.DepartmentRequest;
import com.hospital.management.hospitalbackend.dto.Department.DepartmentResponse;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.model.Department;
import com.hospital.management.hospitalbackend.model.Doctor;
import com.hospital.management.hospitalbackend.repo.DepartmentRepo;
import com.hospital.management.hospitalbackend.repo.DoctorRepo;

import lombok.Data;

@Service
@Data
public class DepartmentService {
    
    private final DepartmentRepo departmentRepo;
    private final DoctorRepo doctorRepo;

    public DepartmentResponse addDepartment(DepartmentRequest request)
    {
        Department department = new Department();
        department.setName(request.getName());
        department.setDescription(request.getDescription());
        
        if (request.getHeadDoctorId() != null) {
            Doctor headDoctor = doctorRepo.findById(request.getHeadDoctorId())
                .orElseThrow(() -> new RuntimeException("Head Doctor not found"));
            department.setHeadDoctor(headDoctor);
        }
        
        if (request.getDoctorIds() != null && !request.getDoctorIds().isEmpty()) {
            List<Doctor> doctors = doctorRepo.findAllById(request.getDoctorIds());
            if (department.getDoctors() == null) {
                department.setDoctors(new HashSet<>());
            }
            department.getDoctors().addAll(doctors);
        }
        department.setCreatedAt(LocalDateTime.now());

        Department savedDept = departmentRepo.save(department);
        return mapToResponse(savedDept);
    }

    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request)
    {
        Department department = departmentRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Department not found"));
            
        department.setName(request.getName());
        department.setDescription(request.getDescription());
        
        if (request.getHeadDoctorId() != null) {
             Doctor headDoctor =     doctorRepo.findById(request.getHeadDoctorId())
                .orElseThrow(() -> new RuntimeException("Head Doctor not found"));
            department.setHeadDoctor(headDoctor);
        }
        
        if (request.getDoctorIds() != null) {
             List<Doctor> doctors = doctorRepo.findAllById(request.getDoctorIds());
             if (department.getDoctors() == null) {
                department.setDoctors(new HashSet<>());
             }
             department.getDoctors().addAll(doctors);
        }
        
        Department savedDept = departmentRepo.save(department);
        return mapToResponse(savedDept);
    }

    public void deleteDepartment(Long id)
    {
        if(!departmentRepo.existsById(id))
        {
            throw new RuntimeException("Department not found");
        }
        departmentRepo.deleteById(id);
    }

    public List<DepartmentResponse> getAllDepartments()
    {
        return departmentRepo.findAll().stream()
            .map(department -> mapToResponse(department, true))
            .collect(Collectors.toList());  
    }

    public Set<DoctorResponse> getDoctorsByDepartmentId(Long id)
    {
        Department department = departmentRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Department not found"));
            
        return department.getDoctors().stream()
            .map(this::mapToDoctorResponse)
            .collect(Collectors.toSet());
    }

    private DepartmentResponse mapToResponse(Department dept) {
        return mapToResponse(dept, true);
    }

    private DepartmentResponse mapToResponse(Department dept, boolean includeDoctors) {
        DepartmentResponse response = new DepartmentResponse();
        response.setId(dept.getId());
        response.setName(dept.getName());
        response.setDescription(dept.getDescription());
        if (dept.getHeadDoctor() != null) {
            response.setHeadDoctorId(dept.getHeadDoctor().getId());
        }
        
        if (includeDoctors && dept.getDoctors() != null) {
            response.setDoctorIds(dept.getDoctors().stream()
                .map(this::mapToDoctorResponse)
                .collect(Collectors.toSet()));
        } else {
            response.setDoctorIds(null);
        }
        return response;
    }

    private DoctorResponse mapToDoctorResponse(Doctor doctor) {
        DoctorResponse response = new DoctorResponse();
        response.setId(doctor.getId());
        response.setName(doctor.getName()); 
        response.setSpecialization(doctor.getSpecialization());
        response.setQualification(doctor.getQualification());
        response.setConsultationFee(doctor.getConsultationFee());
        return response;
    }
}
