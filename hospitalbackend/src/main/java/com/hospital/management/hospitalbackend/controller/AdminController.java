package com.hospital.management.hospitalbackend.controller;

import jakarta.validation.Valid;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hospital.management.hospitalbackend.dto.Department.DepartmentRequest;
import com.hospital.management.hospitalbackend.dto.Department.DepartmentResponse;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.dto.Patient.PatientResponse;
import com.hospital.management.hospitalbackend.dto.User.DeleteUserRequest;
import com.hospital.management.hospitalbackend.service.AdminService;
import com.hospital.management.hospitalbackend.service.DepartmentService;
import com.hospital.management.hospitalbackend.dto.User.Profile.ToggleProfileRequest;
import com.hospital.management.hospitalbackend.dto.User.Profile.UpdateProfileRequest;
import com.hospital.management.hospitalbackend.dto.User.Profile.UpdateRoleRequest;
import com.hospital.management.hospitalbackend.dto.User.Profile.UserResponse;
import com.hospital.management.hospitalbackend.service.SalaryService;
import com.hospital.management.hospitalbackend.dto.Salary.SalaryRequest;
import com.hospital.management.hospitalbackend.dto.Salary.SalaryResponse;

import lombok.Data;

@RequestMapping("/admin")
@RestController
@Data
public class AdminController {

    private final AdminService adminService;
    private final DepartmentService departmentService;
    private final SalaryService salaryService;
    private final com.hospital.management.hospitalbackend.service.UserService userService;
    

    @GetMapping("/get-all-users")
    public ResponseEntity<List<UserResponse>> getAllUsers(){
        return ResponseEntity.ok(adminService.getAllUsers());
    }


    @DeleteMapping("/delete-user")
    public ResponseEntity<String> deleteUser(@Valid @RequestBody DeleteUserRequest request){
        adminService.deleteUser(request.getUsername());
        return ResponseEntity.ok("User deleted successfully");
    }

    @PostMapping("/update-role")
    public ResponseEntity<String> updateRole(@Valid @RequestBody UpdateRoleRequest request){
        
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
    public ResponseEntity<?> addDepartment(@Valid @RequestBody DepartmentRequest departmentRequest){
        DepartmentResponse response = departmentService.addDepartment(departmentRequest);
        if(response == null || response.getId() == null){
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body("Failed to add Department or Department already exists");
        }
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(response);
    }

    @PostMapping("/update-department/{id}")
    public ResponseEntity<String> updateDepartment(@PathVariable Long id, @Valid @RequestBody DepartmentRequest departmentRequest){
        try {
            DepartmentResponse res = departmentService.updateDepartment(id, departmentRequest);
            if(res == null)
            {
                return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body("Failed to update Department");
            }
            return ResponseEntity
                .status(HttpStatus.OK)
                .body("Department updated successfully");
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

    @DeleteMapping("/delete-department/{id}")
    public ResponseEntity<String> deleteDepartment(@PathVariable Long id){
        int res = departmentService.deleteDepartment(id);
        if(res == 0){
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body("Failed to delete Department");
        }
        return ResponseEntity
                .status(HttpStatus.OK)
                .body("Department deleted successfully");
    }

    @GetMapping("/get-department/{id}")
    public ResponseEntity<?> getDepartmentById(@PathVariable Long id){
        return ResponseEntity.ok(departmentService.getDepartmentById(id));
    }

    @GetMapping("/get-doctors-by-department/{departmentId}")
    public ResponseEntity<?> getDoctorsByDepartment(@PathVariable Long departmentId){
        return ResponseEntity.ok(departmentService.getDoctorsByDepartmentId(departmentId));
    }
    
    @PostMapping("/toggle-profile-active")
    public ResponseEntity<String> toggleProfileActive(@Valid @RequestBody ToggleProfileRequest request){
        try {
            UserResponse user = adminService.toggleProfileActive(request);
            if(user == null){
                return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("Profile active toggled failed");
            }
            return ResponseEntity
                .status(HttpStatus.OK)
                .body("Profile active toggled successfully");
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

    @GetMapping("/role-requests/pending")
    public ResponseEntity<List<com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse>> getPendingRoleRequests(){
        return ResponseEntity.ok(adminService.getPendingRoleRequests());
    }

    @GetMapping("/role-requests/all")
    public ResponseEntity<List<com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse>> getAllRoleRequests(){
        return ResponseEntity.ok(adminService.getAllRoleRequests());
    }

    @PostMapping("/role-requests/review")
    public ResponseEntity<String> reviewRoleRequest(@Valid @RequestBody com.hospital.management.hospitalbackend.dto.User.RoleRequest.ReviewRoleRequest request){
        try {
            adminService.reviewRoleRequest(request);
            return ResponseEntity.ok("Role request reviewed successfully");
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

    @PostMapping("/salary/set/{doctorId}")
    public ResponseEntity<SalaryResponse> setSalaryForDoctor(@PathVariable Long doctorId, @Valid @RequestBody SalaryRequest request) {
        return ResponseEntity.ok(salaryService.setSalaryForDoctor(doctorId, request));
    }

    @PostMapping("/salary/pay/{doctorId}")
    public ResponseEntity<SalaryResponse> paySalary(@PathVariable Long doctorId) {
        return ResponseEntity.ok(salaryService.paySalary(doctorId));
    }

    @GetMapping("/salary/all")
    public ResponseEntity<List<SalaryResponse>> getAllSalaries() {
        return ResponseEntity.ok(salaryService.getAllSalaries());
    }

    @GetMapping("/search-users")
    public ResponseEntity<?> searchUsers(@org.springframework.web.bind.annotation.RequestParam("q") String keyword){
        return ResponseEntity.ok(userService.searchUsers(keyword));
    }

    @GetMapping("/search-departments")
    public ResponseEntity<?> searchDepartments(@org.springframework.web.bind.annotation.RequestParam("q") String keyword){
        return ResponseEntity.ok(departmentService.searchDepartments(keyword));
    }
}
