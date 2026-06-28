package com.hospital.management.hospitalbackend.service;

import com.hospital.management.hospitalbackend.exception.ResourceNotFoundException;
import com.hospital.management.hospitalbackend.model.Appointment;
import com.hospital.management.hospitalbackend.repo.AppointmentRepo;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import com.hospital.management.hospitalbackend.model.Users;
import com.hospital.management.hospitalbackend.model.Enum.RoleType;
import com.hospital.management.hospitalbackend.exception.UnauthorizedAccessException;
import jakarta.transaction.Transactional;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;

@Service
@Transactional
public class ReportService {

    @Autowired
    private TemplateEngine templateEngine;

    @Autowired
    private AppointmentRepo appointmentRepo;

    public byte[] generatePatientReport(Long appointmentId, Users user) throws Exception {
        Appointment appointment = appointmentRepo.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        
        boolean isAuthorized = false;
        if (user.getRoles().contains(RoleType.ADMIN)) {
            isAuthorized = true;
        } else if (appointment.getPatient() != null && appointment.getPatient().getId().equals(user.getId())) {
            isAuthorized = true;
        } else if (appointment.getDoctor() != null && appointment.getDoctor().getId().equals(user.getId())) {
            isAuthorized = true;
        }

        if (!isAuthorized) {
            throw new UnauthorizedAccessException("You are not authorized to access this report.");
        }
        
        Context context = new Context();
        context.setVariable("appointment", appointment);
        context.setVariable("patient", appointment.getPatient());
        context.setVariable("doctor", appointment.getDoctor());
        context.setVariable("prescription", appointment.getPrescription());
        context.setVariable("bill", appointment.getBill());
        context.setVariable("currentDate", LocalDate.now().toString());
        
        String htmlContent = templateEngine.process("patient-report", context);
        
        try (ByteArrayOutputStream os = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            builder.withHtmlContent(htmlContent, "classpath:/templates/");
            builder.toStream(os);
            builder.run();
            return os.toByteArray();
        }
    }
}
