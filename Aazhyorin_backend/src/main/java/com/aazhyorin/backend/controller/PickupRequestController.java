package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.PickupRequestEntity;
import com.aazhyorin.backend.security.UserPrincipal;
import com.aazhyorin.backend.service.AuditLogService;
import com.aazhyorin.backend.service.PickupRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/pickups")
@RequiredArgsConstructor
@Tag(name = "Plastic Waste Pickups", description = "Endpoints for plastic waste pickup requests, driver dispatch, and weight payout calculations")
public class PickupRequestController {

    private final PickupRequestService pickupService;
    private final AuditLogService auditLogService;

    @GetMapping
    @Operation(summary = "Get all plastic pickup requests")
    public ResponseEntity<ApiResponse<List<PickupRequestEntity>>> getAll(
            @RequestParam(required = false) String customerId) {
        List<PickupRequestEntity> list = (customerId != null)
                ? pickupService.getPickupsByCustomer(customerId)
                : pickupService.getAllPickups();
        return ResponseEntity.ok(ApiResponse.success("Pickup requests retrieved successfully", list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get pickup request by ID")
    public ResponseEntity<ApiResponse<PickupRequestEntity>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Pickup request retrieved", pickupService.getPickupById(id)));
    }

    @PostMapping
    @Operation(summary = "Schedule a new plastic waste pickup request")
    public ResponseEntity<ApiResponse<PickupRequestEntity>> create(
            @RequestBody PickupRequestEntity pickup,
            @AuthenticationPrincipal UserPrincipal user,
            HttpServletRequest request) {
        PickupRequestEntity created = pickupService.createPickupRequest(pickup);
        auditLogService.createAuditLog(
                "Create Pickup Request",
                "Pickup Request",
                String.format(
                        "Pickup %s created for %s (%s) at %s on %s",
                        created.getPickupNumber(),
                        created.getCustomerName(),
                        created.getEmail(),
                        created.getAddress(),
                        created.getScheduledDate()),
                user,
                request);
        return ResponseEntity.ok(ApiResponse.success("Pickup request created successfully", created));
    }

        @PostMapping("/{id}/cancel")
        @Operation(summary = "Cancel a pickup request")
        public ResponseEntity<ApiResponse<PickupRequestEntity>> cancelPickup(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal user,
            HttpServletRequest request) {
        PickupRequestEntity cancelled = pickupService.cancelPickup(id);
        auditLogService.createAuditLog(
            "Cancel Pickup Request",
            "Pickup Request",
            String.format("Pickup %s cancelled", cancelled.getPickupNumber()),
            user,
            request);
        return ResponseEntity.ok(ApiResponse.success("Pickup request cancelled successfully", cancelled));
        }

    @PatchMapping("/{id}")
    @Operation(summary = "Update pickup request status or details")
    public ResponseEntity<ApiResponse<PickupRequestEntity>> updatePickup(
            @PathVariable String id,
            @RequestBody(required = false) PickupRequestEntity updates,
            @RequestParam(required = false) String status) {
        if (status != null && !status.isBlank()) {
            return ResponseEntity.ok(ApiResponse.success("Pickup status updated", pickupService.updatePickupStatus(id, status)));
        } else if (updates != null) {
            return ResponseEntity.ok(ApiResponse.success("Pickup request updated", pickupService.updatePickup(id, updates)));
        }
        return ResponseEntity.ok(ApiResponse.success("Pickup request retrieved", pickupService.getPickupById(id)));
    }

    @PatchMapping("/{id}/assign")
    @Operation(summary = "Assign driver and vehicle to pickup request")
    public ResponseEntity<ApiResponse<PickupRequestEntity>> assignDriver(
            @PathVariable String id,
            @RequestParam String driverId,
            @RequestParam String vehicleId) {
        return ResponseEntity.ok(ApiResponse.success("Driver assigned successfully", pickupService.assignDriver(id, driverId, vehicleId)));
    }

    @PatchMapping("/{id}/complete")
    @Operation(summary = "Record actual weight and complete plastic waste pickup")
    public ResponseEntity<ApiResponse<PickupRequestEntity>> complete(
            @PathVariable String id,
            @RequestParam Double actualWeight,
            @RequestParam(required = false) BigDecimal pricePerKg) {
        return ResponseEntity.ok(ApiResponse.success("Pickup completed and payout calculated", pickupService.recordWeightAndComplete(id, actualWeight, pricePerKg)));
    }
}
