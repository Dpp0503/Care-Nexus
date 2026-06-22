package com.hospital.management.hospitalbackend.dto.Appointment;

import com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus;

import lombok.Data;

@Data
public class UpdateAppointmentRequest {
    private Long doctorId;
    private Integer hourSlot;
    private String appointmentDate;
    private String reason;
    private AppointmentStatus status;
    @com.fasterxml.jackson.annotation.JsonProperty("isCashPayment")
    private boolean isCashPayment;
    private Double amount;
}
