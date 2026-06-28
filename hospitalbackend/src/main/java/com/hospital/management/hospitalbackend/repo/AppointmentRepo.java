package com.hospital.management.hospitalbackend.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.hospital.management.hospitalbackend.model.Appointment;

public interface AppointmentRepo extends JpaRepository<Appointment, Long>{
    
    @Query("Select Count(*) from Appointment a where a.doctor.id = :doctorId and a.appointmentDate = :appointmentDate and a.hourSlot = :hourSlot")
    Integer isAvailable(Long doctorId, java.time.LocalDate appointmentDate, Integer hourSlot);

    List<Appointment> findByPatientId(Long patientId);
    List<Appointment> findByDoctorId(Long doctorId);

    List<Appointment> findByDoctorIdAndPatientId(Long doctorId, Long patientId);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND " +
           "(LOWER(a.reason) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(a.patient.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(a.patient.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Appointment> searchAppointmentsByDoctor(@Param("doctorId") Long doctorId, @Param("keyword") String keyword);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND " +
           "(LOWER(a.reason) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(a.patient.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(a.patient.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "a.id = :searchId)")
    List<Appointment> searchAppointmentsByDoctorWithId(@Param("doctorId") Long doctorId, @Param("keyword") String keyword, @Param("searchId") Long searchId);
}
