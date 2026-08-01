package com.hospital.management.hospitalbackend.dto.Appointment;

import jakarta.validation.constraints.*;


import com.hospital.management.hospitalbackend.model.Enum.Status.AppointmentStatus;

import lombok.Data;

@Data
public class UpdateAppointmentRequest {
    @NotNull(message = "doctorId is required")
    @Positive(message = "doctorId must be positive")
    private Long doctorId;
    
    @NotNull(message = "hourSlot is required")
    @Min(value = 0, message = "hourSlot cannot be negative")
    @Max(value = 23, message = "hourSlot must be between 0 and 23")
    private Integer hourSlot;
    
    @NotBlank(message = "appointmentDate is required")
    @Pattern(regexp = "^\\d{2}-\\d{2}-\\d{4}$", message = "Date format should be dd-MM-yyyy")
    private String appointmentDate;
    
    @NotBlank(message = "reason is required")
    @Size(max = 500, message = "reason must not exceed 500 characters")
    private String reason;
    private AppointmentStatus status;
    @com.fasterxml.jackson.annotation.JsonProperty("isCashPayment")
    private boolean isCashPayment;
    @NotNull(message = "amount is required")
    @Min(value = 0, message = "amount cannot be negative")
    private Double amount;
}
