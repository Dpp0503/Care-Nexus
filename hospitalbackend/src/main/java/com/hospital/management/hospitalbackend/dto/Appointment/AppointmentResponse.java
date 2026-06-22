package com.hospital.management.hospitalbackend.dto.Appointment;

import java.time.LocalDate;

import com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus;

import lombok.Data;

@Data
public class AppointmentResponse {
    private Long id;
    private Integer hourSlot;
    private LocalDate appointmentDate;
    private AppointmentStatus status;
    private String reason;
    private Long patientId;
    private Long doctorId;
    private String doctorName;
    private String departmentName;
    private Long prescriptionId;
}
