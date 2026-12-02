package com.aazhyorin.backend.entity;

import com.aazhyorin.backend.enums.BookingStatus;
import com.aazhyorin.backend.enums.CustomerType;
import com.aazhyorin.backend.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "cylinder_bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CylinderBookingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String bookingNumber;

    @Column(nullable = false)
    private String customerId;

    private String customerName;
    private String mobileNumber;
    private String email;
    private String deliveryAddress;
    private String deliveryCity;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private CustomerType customerType = CustomerType.DOMESTIC;

    private String cylinderSize; // e.g. "Small (10kg)", "Medium (20kg)", "Large (50kg)"
    @Builder.Default
    private Integer quantity = 1;

    private String bookingDate;
    private String deliveryDate;

    @Builder.Default
    @Column(precision = 10, scale = 2)
    private BigDecimal amount = BigDecimal.ZERO;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BookingStatus status = BookingStatus.RECEIVED;

    private String refillStage; // Booking Received, Verification, Approved, Delivery Assigned, Delivered

    private String assignedDriverId;
    private String assignedVehicleId;

    private String otp;
    @Builder.Default
    private Boolean otpVerified = false;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    private String paymentMode;
    private String paymentReference;

    @Builder.Default
    private BigDecimal refillPrice = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal deliveryCharges = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal taxes = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal discount = BigDecimal.ZERO;

    private String deliveryTimeSlot;

    @Builder.Default
    private Integer emptyCylindersExpected = 0;
    @Builder.Default
    private Integer emptyCylindersCollected = 0;
    @Builder.Default
    private Integer filledCylindersAllocated = 0;

    @Column(columnDefinition = "TEXT")
    private String signatureCaptured;

    @Column(columnDefinition = "TEXT")
    private String deliveryRemarks;

    private String bookingChannel; // Web, App, Admin

    @Builder.Default
    private String source = "UNKNOWN";

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
