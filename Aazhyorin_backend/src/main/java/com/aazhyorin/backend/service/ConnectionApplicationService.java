package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.ConnectionApplicationEntity;
import com.aazhyorin.backend.enums.ConnectionStatus;
import com.aazhyorin.backend.repository.ConnectionApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ConnectionApplicationService {

    private final ConnectionApplicationRepository connectionRepository;
    private final EmailService emailService;

    public List<ConnectionApplicationEntity> getAllApplications() {
        return connectionRepository.findAll();
    }

    public List<ConnectionApplicationEntity> getApplicationsByStatus(ConnectionStatus status) {
        return connectionRepository.findByStatus(status);
    }

    public ConnectionApplicationEntity getApplicationById(String id) {
        return connectionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Connection application not found with id: " + id));
    }

    @Transactional
    public ConnectionApplicationEntity submitApplication(ConnectionApplicationEntity application) {
        if (application.getApplicationNumber() == null || application.getApplicationNumber().isBlank()) {
            long seq = connectionRepository.count() + 1;
            String ref = com.aazhyorin.backend.util.ReferenceIdUtil.generateReferenceId("NC", application.getCity(), seq);
            while (connectionRepository.findByApplicationNumber(ref).isPresent()) {
                seq++;
                ref = com.aazhyorin.backend.util.ReferenceIdUtil.generateReferenceId("NC", application.getCity(), seq);
            }
            application.setApplicationNumber(ref);
        }
        if (application.getAppliedDate() == null) {
            application.setAppliedDate(LocalDateTime.now().toLocalDate().toString());
        }
        application.setStatus(ConnectionStatus.SUBMITTED);
        if (application.getSource() == null || application.getSource().isBlank() || application.getSource().equals("UNKNOWN")) {
            application.setSource("WEBSITE");
        } else {
            String src = application.getSource().trim();
            if (src.equalsIgnoreCase("Website") || src.equalsIgnoreCase("WEBSITE") || src.equalsIgnoreCase("Web")) {
                application.setSource("WEBSITE");
            } else if (src.equalsIgnoreCase("Mobile App") || src.equalsIgnoreCase("MOBILE_APP") || src.equalsIgnoreCase("App")) {
                application.setSource("MOBILE_APP");
            } else {
                application.setSource(src.toUpperCase());
            }
        }
        ConnectionApplicationEntity saved = connectionRepository.save(application);
        try {
            if (saved.getEmail() != null && !saved.getEmail().isBlank()) {
                emailService.sendConnectionRequestReceived(saved.getEmail(), saved);
            }
        } catch (Exception ignored) {
            // best-effort email send
        }
        return saved;
    }

    @Transactional
    public ConnectionApplicationEntity updateStatus(String id, ConnectionStatus status, String remarks, String updatedBy) {
        ConnectionApplicationEntity app = getApplicationById(id);
        app.setStatus(status);
        if (status == ConnectionStatus.REJECTED) {
            app.setRejectionReason(remarks);
            app.setRejectedBy(updatedBy);
            app.setRejectedDate(LocalDateTime.now());
        }
        ConnectionApplicationEntity saved = connectionRepository.save(app);
        try {
            if (saved.getEmail() != null && !saved.getEmail().isBlank()) {
                emailService.sendConnectionStatusUpdated(saved.getEmail(), saved);
            }
        } catch (Exception ignored) {}
        return saved;
    }

    @Transactional
    public ConnectionApplicationEntity scheduleInstallation(String id, String installationDate, String timeSlot, String technician, String vehicle) {
        ConnectionApplicationEntity app = getApplicationById(id);
        app.setInstallationDate(installationDate);
        app.setInstallationTime(timeSlot);
        app.setAssignedTechnician(technician);
        app.setAssignedVehicle(vehicle);
        app.setInstallationStatus("Pending");
        app.setStatus(ConnectionStatus.INSTALLATION_SCHEDULED);
        ConnectionApplicationEntity saved = connectionRepository.save(app);
        try {
            if (saved.getEmail() != null && !saved.getEmail().isBlank()) {
                emailService.sendConnectionStatusUpdated(saved.getEmail(), saved);
            }
        } catch (Exception ignored) {}
        return saved;
    }
}
