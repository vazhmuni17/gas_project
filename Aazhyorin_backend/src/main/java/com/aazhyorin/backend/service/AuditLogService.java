package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.AuditLogEntity;
import com.aazhyorin.backend.enums.UserRole;
import com.aazhyorin.backend.repository.AuditLogRepository;
import com.aazhyorin.backend.security.UserPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogEntity createAuditLog(String action, String module, String details, UserPrincipal user, HttpServletRequest request) {
        String ipAddress = resolveClientIp(request);
        String userId = user != null ? user.getId() : null;
        String userName = user != null ? user.getName() : null;
        UserRole userRole = user != null ? user.getRole() : null;

        AuditLogEntity auditLog = AuditLogEntity.builder()
                .action(action)
                .module(module)
                .details(details)
                .userId(userId)
                .userName(userName)
                .userRole(userRole)
                .ipAddress(ipAddress)
                .build();

        return auditLogRepository.save(auditLog);
    }

    private String resolveClientIp(HttpServletRequest request) {
        if (request == null) {
            return null;
        }
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
