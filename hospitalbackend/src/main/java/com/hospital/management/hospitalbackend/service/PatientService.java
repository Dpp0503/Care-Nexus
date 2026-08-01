package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.BusinessException;


import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.hospital.management.hospitalbackend.dto.Doctor.DoctorResponse;
import com.hospital.management.hospitalbackend.dto.Patient.PatientRequest;
import com.hospital.management.hospitalbackend.dto.Patient.PatientResponse;
import com.hospital.management.hospitalbackend.model.Doctor;
import com.hospital.management.hospitalbackend.model.Patient;
import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.model.Enum.RoleType;
import com.hospital.management.hospitalbackend.repo.DoctorRepo;
import com.hospital.management.hospitalbackend.repo.PatientRepo;
import com.hospital.management.hospitalbackend.repo.UsersRepo;

import jakarta.transaction.Transactional;

import lombok.Data;

@Service
@Data
@Transactional
public class PatientService {
    private final PatientRepo patientRepo;
    private final UsersRepo usersRepo;
    private final DoctorRepo doctorRepo;

    public PatientResponse getPatientById(String id){
      try {
          Patient patient = patientRepo.findById(Long.parseLong(id)).orElseThrow(() -> new BusinessException("Patient not found"));
          PatientResponse response = new PatientResponse();
          response.setId(patient.getId());
          response.setFirstName(patient.getFirstName());
          response.setLastName(patient.getLastName());
          response.setPhoneNumber(patient.getPhoneNumber());
          response.setAddress(patient.getAddress());
          response.setGender(patient.getGender());
          response.setDateOfBirth(patient.getDateOfBirth());
          response.setBloodGroup(patient.getBloodGroup());
          response.setAllergies(patient.getAllergies());
          response.setMedicalHistory(patient.getMedicalHistory());
          response.setMedications(patient.getMedications());
          response.setSurgeries(patient.getSurgeries());
          response.setFamilyHistory(patient.getFamilyHistory());
          return response;
      } catch (Exception e) {
        System.out.println("Error in PatientService.getPatientById: " + e.getMessage());
        return new PatientResponse();
      }
    }

    public PatientResponse updatePatient(String id, PatientRequest request){
        Long userId = Long.parseLong(id);
        Patient patient = patientRepo.findById(userId).orElse(null);
        PatientResponse response = new PatientResponse();
       try {
         if(patient == null){
             patient = new Patient();
             Users user = usersRepo.findById(userId).orElseThrow(() -> new BusinessException("User not found"));
             patient.setUser(user);
         }
 
         patient.setFirstName(request.getFirstName());
         patient.setLastName(request.getLastName());
         patient.setPhoneNumber(request.getPhoneNumber());
         patient.setAddress(request.getAddress());
         patient.setGender(request.getGender());
         patient.setDateOfBirth(request.getDateOfBirth());
         patient.setBloodGroup(request.getBloodGroup());
         patient.setAllergies(request.getAllergies());
         patient.setMedicalHistory(request.getMedicalHistory());
         patient.setMedications(request.getMedications());
         patient.setSurgeries(request.getSurgeries());
         patient.setFamilyHistory(request.getFamilyHistory());
         patientRepo.save(patient);
         response.setId(patient.getId());
         response.setFirstName(patient.getFirstName());
         response.setLastName(patient.getLastName());
         response.setPhoneNumber(patient.getPhoneNumber());
         response.setAddress(patient.getAddress());
         response.setGender(patient.getGender());
         response.setDateOfBirth(patient.getDateOfBirth());
         response.setBloodGroup(patient.getBloodGroup());
         response.setAllergies(patient.getAllergies());
         response.setMedicalHistory(patient.getMedicalHistory());
         response.setMedications(patient.getMedications());
         response.setSurgeries(patient.getSurgeries());
         response.setFamilyHistory(patient.getFamilyHistory());
         return response;
       } catch (Exception e) {
        System.out.println("Error in PatientService.updatePatient: " + e.getMessage());
        return null;
    }
    }

    public int deletePatient(String id){
       try {
         Patient patient = patientRepo.findById(Long.parseLong(id)).orElseThrow(() -> new BusinessException("Patient not found"));
         Users user = usersRepo.findById(Long.parseLong(id)).orElseThrow(() -> new BusinessException("User not found"));
         user.setPatient(null);
         user.getRoles().clear();
         user.getRoles().add(RoleType.NONE);
         usersRepo.save(user);
         patientRepo.deleteById(Long.parseLong(id));
         return 1;
       } catch (Exception e) {
        System.out.println("Error in PatientService.deletePatient: " + e.getMessage());
        return 0;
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

    public DoctorResponse getDoctorById(Long id) {
        Doctor doctor = doctorRepo.findById(id).orElseThrow(() -> new BusinessException("Doctor not found"));
        DoctorResponse d = new DoctorResponse();
        d.setId(doctor.getId());
        d.setName(doctor.getName());
        d.setSpecialization(doctor.getSpecialization());
        d.setQualification(doctor.getQualification());
        d.setConsultationFee(doctor.getConsultationFee());
        d.setDepartments(doctor.getDepartments());
        if (doctor.getUser() != null) {
            d.setIsActive(doctor.getUser().getIsActive());
        } else {
            d.setIsActive(false);
        }
        return d;
    }

    public List<PatientResponse> searchPatients(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return new ArrayList<>();
        }
        List<Patient> patients = patientRepo.searchPatients(keyword);
        List<PatientResponse> responseList = new ArrayList<>();
        for (Patient patient : patients) {
            PatientResponse response = new PatientResponse();
            response.setId(patient.getId());
            response.setFirstName(patient.getFirstName());
            response.setLastName(patient.getLastName());
            response.setPhoneNumber(patient.getPhoneNumber());
            response.setAddress(patient.getAddress());
            response.setGender(patient.getGender());
            response.setDateOfBirth(patient.getDateOfBirth());
            response.setBloodGroup(patient.getBloodGroup());
            response.setAllergies(patient.getAllergies());
            response.setMedicalHistory(patient.getMedicalHistory());
            response.setMedications(patient.getMedications());
            response.setSurgeries(patient.getSurgeries());
            response.setFamilyHistory(patient.getFamilyHistory());
            responseList.add(response);
        }
        return responseList;
    }

}
