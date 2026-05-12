package com.hospital.management.hospitalbackend.dto.Appointment;


import lombok.Data;

@Data
public class AppointmentRequest {
    private Long doctorId;
    private Integer hourSlot;
    private String appointmentDate;
    private String reason;
}
