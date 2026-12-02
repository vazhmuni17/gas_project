package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.SupportTicketEntity;
import com.aazhyorin.backend.security.UserPrincipal;
import com.aazhyorin.backend.service.AuditLogService;
import com.aazhyorin.backend.service.SupportTicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/support-tickets")
@RequiredArgsConstructor
@Tag(name = "Customer Support", description = "Endpoints for support ticket creation, tracking, and resolution")
public class SupportTicketController {

    private final SupportTicketService ticketService;
    private final AuditLogService auditLogService;

    @GetMapping
    @Operation(summary = "Get all support tickets")
    public ResponseEntity<ApiResponse<List<SupportTicketEntity>>> getAll(
            @RequestParam(required = false) String customerId,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String phone) {
        List<SupportTicketEntity> list;
        if (phone != null && !phone.isBlank() && ((customerId != null && !customerId.isBlank()) || (email != null && !email.isBlank()))) {
            list = ticketService.getTicketsByCustomerOrEmailOrPhone(
                    customerId != null ? customerId : "",
                    email != null ? email : "",
                    phone);
        } else if (customerId != null && !customerId.isBlank() && email != null && !email.isBlank()) {
            list = ticketService.getTicketsByCustomerOrEmail(customerId, email);
        } else if (customerId != null && !customerId.isBlank()) {
            list = ticketService.getTicketsByCustomer(customerId);
        } else if (email != null && !email.isBlank()) {
            list = ticketService.getTicketsByEmail(email);
        } else if (phone != null && !phone.isBlank()) {
            list = ticketService.getTicketsByPhone(phone);
        } else {
            list = ticketService.getAllTickets();
        }
        return ResponseEntity.ok(ApiResponse.success("Support tickets retrieved", list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get support ticket by ID")
    public ResponseEntity<ApiResponse<SupportTicketEntity>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Ticket retrieved", ticketService.getTicketById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new support ticket")
    public ResponseEntity<ApiResponse<SupportTicketEntity>> create(
            @RequestBody SupportTicketEntity ticket,
            @AuthenticationPrincipal UserPrincipal user,
            HttpServletRequest request) {
        SupportTicketEntity created = ticketService.createTicket(ticket);
        auditLogService.createAuditLog(
                "Create Support Ticket",
                "Support Ticket",
                String.format(
                        "Ticket %s created for %s (%s) category=%s subject=%s",
                        created.getTicketNumber(),
                        created.getCustomerName(),
                        created.getEmail(),
                        created.getCategory(),
                        created.getSubject()),
                user,
                request);
        return ResponseEntity.ok(ApiResponse.success("Ticket created", created));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update support ticket")
    public ResponseEntity<ApiResponse<SupportTicketEntity>> update(
            @PathVariable String id,
            @RequestBody java.util.Map<String, Object> updates) {
        return ResponseEntity.ok(ApiResponse.success("Ticket updated successfully", ticketService.updateTicket(id, updates)));
    }

    @PatchMapping("/{id}")
    @Operation(summary = "Patch support ticket")
    public ResponseEntity<ApiResponse<SupportTicketEntity>> patch(
            @PathVariable String id,
            @RequestBody java.util.Map<String, Object> updates) {
        return ResponseEntity.ok(ApiResponse.success("Ticket updated successfully", ticketService.updateTicket(id, updates)));
    }

    @PatchMapping("/{id}/resolve")
    @Operation(summary = "Resolve support ticket")
    public ResponseEntity<ApiResponse<SupportTicketEntity>> resolve(
            @PathVariable String id,
            @RequestParam String resolutionNotes,
            @RequestParam(required = false) String assignedTo) {
        return ResponseEntity.ok(ApiResponse.success("Ticket resolved", ticketService.resolveTicket(id, resolutionNotes, assignedTo)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete support ticket")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        ticketService.deleteTicket(id);
        return ResponseEntity.ok(ApiResponse.success("Ticket deleted successfully", null));
    }
}

