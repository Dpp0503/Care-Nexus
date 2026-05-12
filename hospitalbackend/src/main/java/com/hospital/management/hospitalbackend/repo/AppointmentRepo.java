package com.hospital.management.hospitalbackend.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.hospital.management.hospitalbackend.model.Appointment;

public interface AppointmentRepo extends JpaRepository<Appointment, Long>{
    
    @Query("Select Count(*) from Appointment a where a.doctor.id = :doctorId and a.appointmentDate = :appointmentDate and a.hourSlot = :hourSlot")
    Integer isAvailable(Long doctorId, java.time.LocalDate appointmentDate, Integer hourSlot);

    List<Appointment> findByPatientId(Long patientId);
    List<Appointment> findByDoctorId(Long doctorId);

    List<Appointment> findByDoctorIdAndPatientId(Long doctorId, Long patientId);
}
