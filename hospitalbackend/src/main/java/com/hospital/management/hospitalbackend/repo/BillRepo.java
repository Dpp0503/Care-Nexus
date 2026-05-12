package com.hospital.management.hospitalbackend.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.management.hospitalbackend.model.Bill;
import com.hospital.management.hospitalbackend.model.Enum.Status.BillStatus;

public interface BillRepo extends JpaRepository<Bill, Long> {
    List<Bill> findByPatientId(Long patientId);
    Optional<Bill> findByAppointmentId(Long appointmentId);
    List<Bill> findByAppointmentDoctorId(Long doctorId);
    Optional<Bill> findByAppointment(Long appointmentId);

    Optional<Bill> findByPatient(Long patientId);

    List<Bill> findByPatientIdAndStatus(Long patientId, BillStatus status);
    Bill getBillByTransactionId(Long orderId);


    //Previosuly used query can be done using JPA 
    // // @Query("SELECT SUM(b.amount) FROM Bill b WHERE b.patient.id = :patientId")
    // // Double getPatientTotalBill(Long patientId);

    // @Query("SELECT SUM(b.amount) FROM Bill b JOIN Appointment a ON b.appointment.id = a.id WHERE a.doctor.id = :doctorId")
    // Double getDoctorTotalAmount(Long doctorId);

    // @Query("Select b from Bill b JOIN Appointment a ON b.appointment.id = a.id WHERE a.doctor.id = :doctorId")
    // Optional<Bill> findByDoctorId(Long doctorId);

    // @Query("Select b from Bill b JOIN Appointment a ON b.appointment.id = a.id WHERE a.doctor.id = :doctorId AND b.status = :status")
    // Optional<Bill> findByDoctorIdAndStatus(Long doctorId, BillStatus status);

}


