package com.hospital.management.hospitalbackend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Appointment.AppointmentResponse;
import com.hospital.management.hospitalbackend.dto.Bill.BillResponse;
import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.dto.Patient.PatientResponse;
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

    public List<UserResponse> getAllUsers(){
        List<Users> users = usersRepo.findAll();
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
     }  

     public void deleteUser(String UserName){
        System.out.println("Deleting: " + UserName);
        usersRepo.deleteByUsername(UserName);
     }

     public void updateRole(UpdateRoleRequest request){
        Users user = usersRepo.findByUsername(request.getUsername()).orElseThrow(() -> new RuntimeException("User not found"));

        List<BillResponse> bills = billService.getBillsByPatient(user.getId());
        if(!bills.isEmpty()){
            throw new RuntimeException("User has bills, cannot update role");
        }

        List<AppointmentResponse> appointment = appointmentService.getAppointments(user.getId().toString());
        if(!appointment.isEmpty())
        {
            throw new RuntimeException("User has appointments, cannot update role");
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
        List<Patient> patients = patientRepo.findAll();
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
            response.add(p);
        }
        return response;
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
            response.add(d);
        }
        return response;
    }

}
