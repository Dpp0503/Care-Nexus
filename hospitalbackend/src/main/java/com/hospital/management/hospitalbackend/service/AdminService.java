package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;

import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.security.autoconfigure.SecurityProperties.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Appointment.AppointmentResponse;
import com.hospital.management.hospitalbackend.dto.Bill.BillResponse;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.dto.Patient.PatientResponse;
import com.hospital.management.hospitalbackend.dto.User.Profile.ToggleProfileRequest;
import com.hospital.management.hospitalbackend.dto.User.Profile.UpdateProfileRequest;
import com.hospital.management.hospitalbackend.dto.User.Profile.UpdateRoleRequest;
import com.hospital.management.hospitalbackend.model.Bill;
import com.hospital.management.hospitalbackend.model.Doctor;
import com.hospital.management.hospitalbackend.model.Patient;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.repo.DoctorRepo;
import com.hospital.management.hospitalbackend.repo.PatientRepo;
import com.hospital.management.hospitalbackend.repo.UsersRepo;

import jakarta.transaction.Transactional;

import com.hospital.management.hospitalbackend.model.Enum.RoleType; // Assuming RoleType is in this package or similar
import com.hospital.management.hospitalbackend.dto.User.Profile.UserResponse;
import lombok.Data;

@Service
@Data
@Transactional
public class AdminService {
    private final UsersRepo usersRepo;
    private final PasswordEncoder passwordEncoder;
    private final DoctorRepo doctorRepo;
    private final PatientRepo patientRepo;
    private final AppointmentService appointmentService;
    private final BillService billService;
    private final com.hospital.management.hospitalbackend.repo.RoleRequestRepo roleRequestRepo;

    public List<UserResponse> getAllUsers(){
       try {
         List<Users> users = usersRepo.findAll();
         if(users.isEmpty()){
             throw new BusinessException("No users found");
         }
         List<UserResponse> response = new ArrayList<>();
         for(Users user : users){
             UserResponse u = new UserResponse();
             u.setId(user.getId());
             u.setUsername(user.getUsername());
             u.setIsActive(user.getIsActive());
             u.setRoles(user.getRoles());
 
             if(user.getPatient()!=null && user.getRoles().contains(RoleType.PATIENT)){
                 PatientResponse p = new PatientResponse();
                 p.setId(user.getPatient().getId());
                 p.setFirstName(user.getPatient().getFirstName());
                 p.setLastName(user.getPatient().getLastName());
                 p.setPhoneNumber(user.getPatient().getPhoneNumber());
                 p.setAddress(user.getPatient().getAddress());
                 p.setGender(user.getPatient().getGender());
                 p.setDateOfBirth(user.getPatient().getDateOfBirth());
                 p.setBloodGroup(user.getPatient().getBloodGroup());
                 p.setAllergies(user.getPatient().getAllergies());
                 p.setMedicalHistory(user.getPatient().getMedicalHistory());
                 p.setMedications(user.getPatient().getMedications());
                 p.setSurgeries(user.getPatient().getSurgeries());
                 p.setFamilyHistory(user.getPatient().getFamilyHistory());
                 u.setPatient(p);
             }
 
             if(user.getDoctor()!=null && user.getRoles().contains(RoleType.DOCTOR)){
                 DoctorResponse d = new DoctorResponse();
                 d.setId(user.getDoctor().getId());
                 d.setName(user.getDoctor().getName());
                 d.setSpecialization(user.getDoctor().getSpecialization());
                 d.setQualification(user.getDoctor().getQualification());
                 d.setConsultationFee(user.getDoctor().getConsultationFee());
                 u.setDoctor(d);
             }
             response.add(u);
         }
         return response;
       } catch (Exception e) {
            List<UserResponse> response = new ArrayList<>();
            return response;
    }
     }  

     public void deleteUser(String UserName){
        System.out.println("Deleting: " + UserName);
        usersRepo.deleteByUsername(UserName);
     }

     public void updateRole(UpdateRoleRequest request){
        Users user = usersRepo.findByUsername(request.getUsername()).orElseThrow(() -> new BusinessException("User not found"));

        List<BillResponse> bills = billService.getBillsByPatient(user.getId());
        if(!bills.isEmpty()){
            throw new BusinessException("User has bills, cannot update role");
        }

        List<AppointmentResponse> appointment = appointmentService.getAppointments(user.getId().toString());
        if(!appointment.isEmpty())
        {
            throw new BusinessException("User has appointments, cannot update role");
        }
    
        if(request.getRole() == RoleType.DOCTOR && user.getDoctor() == null){
            Patient patient = user.getPatient();
            if(patient != null){
                user.setPatient(null);
                patientRepo.delete(patient); 
            }
            Doctor doctor = new Doctor();
            doctor.setUser(user);
            user.setDoctor(doctor);
            doctorRepo.save(doctor);
        }
        else if(request.getRole() == RoleType.PATIENT && user.getPatient() == null){
            Doctor doctor = user.getDoctor();
            if(doctor != null){
                user.setDoctor(null);
                doctorRepo.delete(doctor);
            }
            Patient patient = new Patient();
            patient.setUser(user);
            user.setPatient(patient);
            patientRepo.save(patient);
        }
        user.getRoles().clear();
        user.getRoles().add(request.getRole());
        usersRepo.save(user);
    }

    public List<PatientResponse> getAllPatients(){
       try {
         List<Patient> patients = patientRepo.findAll();
         if(patients.isEmpty()){
             throw new BusinessException("No patients found");
         }
         List<PatientResponse> response = new ArrayList<>();
         for(Patient patient : patients){
             PatientResponse p = new PatientResponse();
             p.setId(patient.getId());
             p.setFirstName(patient.getFirstName());
             p.setLastName(patient.getLastName());
             p.setPhoneNumber(patient.getPhoneNumber());
             p.setAddress(patient.getAddress());
             p.setGender(patient.getGender());
             p.setDateOfBirth(patient.getDateOfBirth());
             p.setBloodGroup(patient.getBloodGroup());
             p.setAllergies(patient.getAllergies());
             p.setMedicalHistory(patient.getMedicalHistory());
             p.setMedications(patient.getMedications());
             p.setSurgeries(patient.getSurgeries());
             p.setFamilyHistory(patient.getFamilyHistory());
             if (patient.getUser() != null) {
                 p.setIsActive(patient.getUser().getIsActive());
             } else {
                 p.setIsActive(false);
             }
             response.add(p);
         }
         return response;
       } catch (Exception e) {
            List<PatientResponse> response = new ArrayList<>();
            return response;
       }
    }

    public List<DoctorResponse> getAllDoctors(){
        List<Doctor> doctors = doctorRepo.findAll();
        List<DoctorResponse> response = new ArrayList<>();
        for(Doctor doctor : doctors){
            DoctorResponse d = new DoctorResponse();
            d.setId(doctor.getId());
            d.setName(doctor.getName());
            d.setSpecialization(doctor.getSpecialization());
            d.setQualification(doctor.getQualification());
            d.setConsultationFee(doctor.getConsultationFee());
            if (doctor.getUser() != null) {
                d.setIsActive(doctor.getUser().getIsActive());
            } else {
                d.setIsActive(false);
            }
            response.add(d);
        }
        return response;
    }

    public UserResponse toggleProfileActive(ToggleProfileRequest request) {
       try {
        System.out.println("Request: " + request.getId());
         Users user = usersRepo.findById(Long.valueOf(request.getId())).orElseThrow(() -> new BusinessException("User not found"));
         user.setIsActive(!user.getIsActive());
         usersRepo.save(user); 
         
         UserResponse response = new UserResponse();
         response.setId(user.getId());
         response.setUsername(user.getUsername());
         response.setIsActive(user.getIsActive());
         response.setRoles(user.getRoles());
         return response;  
       } catch (Exception e) {
        System.out.println(e.getMessage());
        return null;
       }
    }

    public List<com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse> getPendingRoleRequests() {
        List<com.hospital.management.hospitalbackend.model.RoleRequest> requests = roleRequestRepo.findByStatus(com.hospital.management.hospitalbackend.model.Enum.RoleRequestStatus.PENDING);
        List<com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse> response = new ArrayList<>();
        
        for (com.hospital.management.hospitalbackend.model.RoleRequest req : requests) {
            com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse res = new com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse();
            res.setId(req.getId());
            res.setUsername(req.getUser().getUsername());
            res.setRequestedRole(req.getRequestedRole());
            res.setStatus(req.getStatus());
            res.setMessage(req.getMessage());
            res.setCreatedAt(req.getCreatedAt());
            response.add(res);
        }
        return response;
    }

    public List<com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse> getAllRoleRequests() {
        List<com.hospital.management.hospitalbackend.model.RoleRequest> requests = roleRequestRepo.findAll();
        List<com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse> response = new ArrayList<>();
        
        for (com.hospital.management.hospitalbackend.model.RoleRequest req : requests) {
            com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse res = new com.hospital.management.hospitalbackend.dto.User.RoleRequest.RoleRequestResponse();
            res.setId(req.getId());
            res.setUsername(req.getUser().getUsername());
            res.setRequestedRole(req.getRequestedRole());
            res.setStatus(req.getStatus());
            res.setMessage(req.getMessage());
            res.setCreatedAt(req.getCreatedAt());
            response.add(res);
        }
        return response;
    }

    public void reviewRoleRequest(com.hospital.management.hospitalbackend.dto.User.RoleRequest.ReviewRoleRequest reviewReq) {
        com.hospital.management.hospitalbackend.model.RoleRequest req = roleRequestRepo.findById(reviewReq.getRequestId())
            .orElseThrow(() -> new BusinessException("Role request not found"));
            
        req.setStatus(reviewReq.getStatus());
        roleRequestRepo.save(req);
        
        if (reviewReq.getStatus() == com.hospital.management.hospitalbackend.model.Enum.RoleRequestStatus.APPROVED) {
            UpdateRoleRequest updateRoleReq = new UpdateRoleRequest();
            updateRoleReq.setUsername(req.getUser().getUsername());
            updateRoleReq.setRole(req.getRequestedRole());
            this.updateRole(updateRoleReq);
        }
    }
}
