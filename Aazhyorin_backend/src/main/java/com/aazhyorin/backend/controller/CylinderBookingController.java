package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.CylinderBookingEntity;
import com.aazhyorin.backend.enums.BookingStatus;
import com.aazhyorin.backend.security.UserPrincipal;
import com.aazhyorin.backend.service.AuditLogService;
import com.aazhyorin.backend.service.CylinderBookingService;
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
@RequestMapping("/api/v1/cylinder-bookings")
@RequiredArgsConstructor
@Tag(name = "Cylinder Bookings", description = "Endpoints for bio-CNG cylinder refill bookings & delivery lifecycle")
public class CylinderBookingController {

    private final CylinderBookingService bookingService;
    private final AuditLogService auditLogService;

    @GetMapping
    @Operation(summary = "Get all cylinder bookings")
    public ResponseEntity<ApiResponse<List<CylinderBookingEntity>>> getAll(
            @RequestParam(name = "customerId", required = false) String customerId) {
        List<CylinderBookingEntity> list = (customerId != null)
                ? bookingService.getBookingsByCustomer(customerId)
                : bookingService.getAllBookings();
        return ResponseEntity.ok(ApiResponse.success("Bookings retrieved successfully", list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get cylinder booking by ID")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> getById(@PathVariable(name = "id") String id) {
        return ResponseEntity.ok(ApiResponse.success("Booking retrieved", bookingService.getBookingById(id)));
    }

    @GetMapping("/customer/{customerId}")
    @Operation(summary = "Get cylinder bookings by Customer ID")
    public ResponseEntity<ApiResponse<List<CylinderBookingEntity>>> getByCustomerId(@PathVariable(name = "customerId") String customerId) {
        return ResponseEntity.ok(ApiResponse.success("Bookings retrieved for customer", bookingService.getBookingsByCustomer(customerId)));
    }

    @PostMapping
    @Operation(summary = "Create a new cylinder booking")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> create(
            @RequestBody CylinderBookingEntity booking,
            @AuthenticationPrincipal UserPrincipal user,
            HttpServletRequest request) {
        CylinderBookingEntity created = bookingService.createBooking(booking);
        auditLogService.createAuditLog(
                "Create Cylinder Booking",
                "Cylinder Booking",
                String.format(
                        "Booking %s created for %s (%s) deliveryDate=%s amount=%s",
                        created.getBookingNumber(),
                        created.getCustomerName(),
                        created.getMobileNumber(),
                        created.getDeliveryDate(),
                        created.getAmount()),
                user,
                request);
        return ResponseEntity.ok(ApiResponse.success("Cylinder booking created successfully", created));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel a cylinder booking")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> cancelBooking(@PathVariable(name = "id") String id) {
        return ResponseEntity.ok(ApiResponse.success("Cylinder booking cancelled successfully", bookingService.cancelBooking(id)));
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'OPERATIONS_MANAGER', 'DISPATCHER')")
    @Operation(summary = "Assign driver and vehicle to booking")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> assignDriver(
            @PathVariable(name = "id") String id,
            @RequestParam(name = "driverId") String driverId,
            @RequestParam(name = "vehicleId") String vehicleId) {
        return ResponseEntity.ok(ApiResponse.success("Driver assigned successfully", bookingService.assignDriver(id, driverId, vehicleId)));
    }

    @PostMapping("/{id}/verify-otp")
    @Operation(summary = "Verify OTP and complete cylinder delivery")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> verifyOtp(
            @PathVariable(name = "id") String id,
            @RequestParam(name = "otp") String otp,
            @RequestParam(name = "remarks", required = false) String remarks) {
        return ResponseEntity.ok(ApiResponse.success("Delivery completed successfully", bookingService.verifyOtpAndCompleteDelivery(id, otp, remarks)));
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'OPERATIONS_MANAGER')")
    @Operation(summary = "Verify cylinder refill booking & photo details")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> verifyBooking(@PathVariable(name = "id") String id) {
        return ResponseEntity.ok(ApiResponse.success("Booking verified successfully and confirmation email sent", bookingService.verifyBooking(id)));
    }

    @PatchMapping("/{id}/stage")
    @Operation(summary = "Update cylinder refill stage")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> updateStage(
            @PathVariable(name = "id") String id,
            @RequestParam(name = "stage") String stage) {
        return ResponseEntity.ok(ApiResponse.success("Refill stage updated successfully", bookingService.updateRefillStage(id, stage)));
    }

    @PatchMapping(value = {"/{id}/pay", "/{id}/payment-status"})
    @Operation(summary = "Update payment status of cylinder booking")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> updatePaymentStatus(
            @PathVariable(name = "id") String id,
            @RequestParam(name = "paymentStatus", required = false) String statusParam,
            @RequestParam(name = "paymentMode", required = false) String modeParam,
            @RequestParam(name = "paymentReference", required = false) String refParam,
            @RequestBody(required = false) java.util.Map<String, Object> body) {
        String status = statusParam;
        String mode = modeParam;
        String ref = refParam;

        if (body != null) {
            if (status == null && body.containsKey("paymentStatus")) {
                status = String.valueOf(body.get("paymentStatus"));
            }
            if (status == null && body.containsKey("status")) {
                status = String.valueOf(body.get("status"));
            }
            if (mode == null && body.containsKey("paymentMode")) {
                mode = String.valueOf(body.get("paymentMode"));
            }
            if (mode == null && body.containsKey("paymentMethod")) {
                mode = String.valueOf(body.get("paymentMethod"));
            }
            if (ref == null && body.containsKey("paymentReference")) {
                ref = String.valueOf(body.get("paymentReference"));
            }
            if (ref == null && body.containsKey("referenceNumber")) {
                ref = String.valueOf(body.get("referenceNumber"));
            }
        }

        if (status == null || status.isBlank()) {
            status = "PAID";
        }

        CylinderBookingEntity updated = bookingService.updatePaymentStatus(id, status, mode, ref);
        return ResponseEntity.ok(ApiResponse.success("Booking payment status updated successfully", updated));
    }
}

