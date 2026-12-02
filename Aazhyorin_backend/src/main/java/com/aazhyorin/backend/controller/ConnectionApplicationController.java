package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.ConnectionApplicationEntity;
import com.aazhyorin.backend.enums.ConnectionStatus;
import com.aazhyorin.backend.security.UserPrincipal;
import com.aazhyorin.backend.service.AuditLogService;
import com.aazhyorin.backend.service.ConnectionApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/connections")
@RequiredArgsConstructor
@Tag(name = "Gas Connections", description = "Endpoints for new gas connection applications & workflow management")
public class ConnectionApplicationController {

    private final ConnectionApplicationService connectionService;
    private final AuditLogService auditLogService;

    @GetMapping
    @Operation(summary = "Get connection applications list")
    public ResponseEntity<ApiResponse<List<ConnectionApplicationEntity>>> getAll(
            @RequestParam(required = false) ConnectionStatus status) {
        List<ConnectionApplicationEntity> list = (status != null)
                ? connectionService.getApplicationsByStatus(status)
                : connectionService.getAllApplications();
        return ResponseEntity.ok(ApiResponse.success("Applications retrieved successfully", list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get application details by ID")
    public ResponseEntity<ApiResponse<ConnectionApplicationEntity>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Application retrieved", connectionService.getApplicationById(id)));
    }

    @PostMapping
    @Operation(summary = "Submit a new gas connection application")
    public ResponseEntity<ApiResponse<ConnectionApplicationEntity>> submit(
            @RequestBody ConnectionApplicationEntity application,
            @AuthenticationPrincipal UserPrincipal user,
            HttpServletRequest request) {
        ConnectionApplicationEntity created = connectionService.submitApplication(application);
        try {
            auditLogService.createAuditLog(
                    "Submit Connection Application",
                    "Connection Application",
                    String.format(
                            "Application %s submitted for %s (%s) in %s, status=%s",
                            created.getApplicationNumber(),
                            created.getApplicantName(),
                            created.getEmail(),
                            created.getCity(),
                            created.getStatus()),
                    user,
                    request);
        } catch (Exception ignored) {}
        return ResponseEntity.ok(ApiResponse.success("Application submitted successfully", created));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'OPERATIONS_MANAGER', 'SALES_EXECUTIVE')")
    @Operation(summary = "Update connection application status")
    public ResponseEntity<ApiResponse<ConnectionApplicationEntity>> updateStatus(
            @PathVariable String id,
            @RequestParam ConnectionStatus status,
            @RequestParam(required = false) String remarks,
            @AuthenticationPrincipal UserPrincipal user) {
        String updatedBy = (user != null) ? user.getUsername() : "System";
        return ResponseEntity.ok(ApiResponse.success("Status updated", connectionService.updateStatus(id, status, remarks, updatedBy)));
    }

    @PatchMapping("/{id}/installation")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'OPERATIONS_MANAGER')")
    @Operation(summary = "Schedule connection installation")
    public ResponseEntity<ApiResponse<ConnectionApplicationEntity>> scheduleInstallation(
            @PathVariable String id,
            @RequestParam String installationDate,
            @RequestParam String timeSlot,
            @RequestParam String technician,
            @RequestParam String vehicle) {
        return ResponseEntity.ok(ApiResponse.success("Installation scheduled",
                connectionService.scheduleInstallation(id, installationDate, timeSlot, technician, vehicle)));
    }
}
