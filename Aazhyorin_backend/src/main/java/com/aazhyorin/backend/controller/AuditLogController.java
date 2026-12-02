package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.AuditLogEntity;
import com.aazhyorin.backend.repository.AuditLogRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/audit-logs")
@RequiredArgsConstructor
@Tag(name = "Audit Logs", description = "System activity and audit trail endpoints")
public class AuditLogController {

    private final AuditLogRepository auditLogRepository;

    @GetMapping
    @Operation(summary = "Get all audit logs ordered by timestamp desc")
    public ResponseEntity<ApiResponse<List<AuditLogEntity>>> getAll() {
        List<AuditLogEntity> logs = auditLogRepository.findAllByOrderByTimestampDesc();
        return ResponseEntity.ok(ApiResponse.success("Audit logs retrieved", logs));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get audit log by ID")
    public ResponseEntity<ApiResponse<AuditLogEntity>> getById(@PathVariable String id) {
        return auditLogRepository.findById(id)
                .map(log -> ResponseEntity.ok(ApiResponse.success("Audit log found", log)))
                .orElse(ResponseEntity.notFound().<ApiResponse<AuditLogEntity>>build());
    }

    @PostMapping
    @Operation(summary = "Create an audit log entry")
    public ResponseEntity<ApiResponse<AuditLogEntity>> create(@RequestBody AuditLogEntity log) {
        AuditLogEntity saved = auditLogRepository.save(log);
        return ResponseEntity.ok(ApiResponse.success("Audit log created", saved));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get audit logs for a specific user")
    public ResponseEntity<ApiResponse<List<AuditLogEntity>>> getByUser(@PathVariable String userId) {
        List<AuditLogEntity> logs = auditLogRepository.findByUserIdOrderByTimestampDesc(userId);
        return ResponseEntity.ok(ApiResponse.success("User audit logs retrieved", logs));
    }
}
