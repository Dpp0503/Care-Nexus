package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Department.DepartmentRequest;
import com.hospital.management.hospitalbackend.dto.Department.DepartmentResponse;
import com.hospital.management.hospitalbackend.dto.Department.DoctorDepartmentViewResponse;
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
        try {
            Department department = new Department();
            department.setName(request.getName());
            department.setDescription(request.getDescription());
            
            if (request.getHeadDoctorId() != null) {
                Doctor headDoctor = doctorRepo.findById(request.getHeadDoctorId())
                    .orElseThrow(() -> new BusinessException("Head Doctor not found"));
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
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request)
    {
        try {
            Department department = departmentRepo.findById(id)
                .orElseThrow(() -> new BusinessException("Department not found"));
                
            department.setName(request.getName());
            department.setDescription(request.getDescription());
            
            if (request.getHeadDoctorId() != null) {
                 Doctor headDoctor =     doctorRepo.findById(request.getHeadDoctorId())
                    .orElseThrow(() -> new BusinessException("Head Doctor not found"));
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
        } catch (Exception e) {
            return null;
        }
    }

    public int deleteDepartment(Long id)
    {
        try {
            Department dept = departmentRepo.findById(id).orElseThrow(() -> new BusinessException("Department not found"));
            
            if (dept.getHeadDoctor() != null) {
                Doctor headDoctor = dept.getHeadDoctor();
                headDoctor.setHeadDepartment(null);
                doctorRepo.save(headDoctor); 
            }
            
            if (dept.getDoctors() != null) {
                for (Doctor doctor : dept.getDoctors()) {
                    if (doctor.getDepartments() != null) {
                        doctor.getDepartments().remove(dept);
                    }
                }
                doctorRepo.saveAll(dept.getDoctors());
                dept.getDoctors().clear();
            }
            
            dept.setHeadDoctor(null);
            departmentRepo.save(dept);
            
            departmentRepo.delete(dept);
            return 1;
        } catch (Exception e) {
            e.printStackTrace();
            return 0;
        }
    }

    public List<DepartmentResponse> getAllDepartments()
    {
        return departmentRepo.findAll().stream()
            .map(department -> mapToResponse(department, true))
            .collect(Collectors.toList());  
    }

    public DepartmentResponse getDepartmentById(Long id)
    {
        try {
            Department department = departmentRepo.findById(id)
                .orElseThrow(() -> new BusinessException("Department not found"));
            return mapToResponse(department, true);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Set<DoctorResponse> getDoctorsByDepartmentId(Long id)
    {
        Department department = departmentRepo.findById(id)
            .orElseThrow(() -> new BusinessException("Department not found"));
            
        return department.getDoctors().stream()
            .map(this::mapToDoctorResponse)
            .collect(Collectors.toSet());
    }

    public List<DoctorDepartmentViewResponse> getDoctorDepartmentsView() {
        return departmentRepo.findAll().stream().map(dept -> {
            DoctorDepartmentViewResponse res = new DoctorDepartmentViewResponse();
            res.setId(dept.getId());
            res.setName(dept.getName());
            res.setDescription(dept.getDescription());
            if (dept.getHeadDoctor() != null) {
                res.setHeadDoctorName(dept.getHeadDoctor().getName());
                res.setHeadDoctorSpecialization(dept.getHeadDoctor().getSpecialization());
            }
            if (dept.getDoctors() != null) {
                List<DoctorDepartmentViewResponse.DoctorInfo> docs = dept.getDoctors().stream().map(d -> {
                    DoctorDepartmentViewResponse.DoctorInfo info = new DoctorDepartmentViewResponse.DoctorInfo();
                    info.setId(d.getId());
                    info.setName(d.getName());
                    info.setSpecialization(d.getSpecialization());
                    info.setQualification(d.getQualification());
                    return info;
                }).collect(Collectors.toList());
                res.setDoctors(docs);
            }
            return res;
        }).collect(Collectors.toList());
    }

    public List<DepartmentResponse> searchDepartments(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return new ArrayList<>();
        }
        return departmentRepo.searchDepartments(keyword).stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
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
        response.setBio(doctor.getBio());
        return response;
    }
}
