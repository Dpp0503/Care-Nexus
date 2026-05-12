package com.hospital.management.hospitalbackend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hospital.management.hospitalbackend.dto.Department.DepartmentRequest;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.dto.Patient.PatientResponse;
import com.hospital.management.hospitalbackend.dto.User.DeleteUserRequest;
import com.hospital.management.hospitalbackend.service.AdminService;
import com.hospital.management.hospitalbackend.service.DepartmentService;
import com.hospital.management.hospitalbackend.dto.User.Profile.UpdateRoleRequest;
import com.hospital.management.hospitalbackend.dto.User.Profile.UserResponse;

import lombok.Data;

@RequestMapping("/admin")
@RestController
@Data
public class AdminController {

    private final AdminService adminService;
    private final DepartmentService departmentService;
    

    @GetMapping("/get-all-users")
    public ResponseEntity<List<UserResponse>> getAllUsers(){
        return ResponseEntity.ok(adminService.getAllUsers());
    }


    @DeleteMapping("/delete-user")
    public ResponseEntity<String> deleteUser(@RequestBody DeleteUserRequest request){
        adminService.deleteUser(request.getUsername());
        return ResponseEntity.ok("User deleted successfully");
    }

    @PostMapping("/update-role")
    public ResponseEntity<String> updateRole(@RequestBody UpdateRoleRequest request){
        
        adminService.updateRole(request); 
        return ResponseEntity.ok("Role updated successfully");
    }

    @GetMapping("/get-all-patients")
    public ResponseEntity<List<PatientResponse>> getAllPatients(){
        return ResponseEntity.ok(adminService.getAllPatients());
    }

    @GetMapping("/get-all-doctors")
    public ResponseEntity<List<DoctorResponse>> getAllDoctors(){
        System.out.println("Getting all doctors");
        return ResponseEntity.ok(adminService.getAllDoctors());
    }

    @PostMapping("/add-department")
    public ResponseEntity<String> addDepartment(@RequestBody DepartmentRequest departmentRequest){
        departmentService.addDepartment(departmentRequest);
        return ResponseEntity.ok("Department added successfully");
    }

    @PostMapping("/update-department/{id}")
    public ResponseEntity<String> updateDepartment(@PathVariable Long id, @RequestBody DepartmentRequest departmentRequest){
        try {
            departmentService.updateDepartment(id, departmentRequest);
            return ResponseEntity.ok("Department updated successfully");
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

    @DeleteMapping("/delete-department/{id}")
    public ResponseEntity<String> deleteDepartment(@PathVariable Long id){
        departmentService.deleteDepartment(id);
        return ResponseEntity.ok("Department deleted successfully");
    }
}
