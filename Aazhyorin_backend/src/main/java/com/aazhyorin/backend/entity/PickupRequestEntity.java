package com.aazhyorin.backend.entity;

import com.aazhyorin.backend.enums.CustomerType;
import com.aazhyorin.backend.enums.PaymentStatus;
import com.aazhyorin.backend.enums.PickupStatus;
import com.aazhyorin.backend.enums.WasteCategory;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pickup_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PickupRequestEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String pickupNumber;

    @Column(nullable = false)
    private String customerId;

    private String customerName;
    private String mobileNumber;
    private String alternateMobile;
    private String email;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private CustomerType customerType = CustomerType.DOMESTIC;

    @Column(columnDefinition = "TEXT")
    private String address;

    private String doorNo;
    private String street;
    private String landmark;
    private String city;
    private String district;
    private String state;
    private String pincode;
    private String area;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private WasteCategory wasteCategory = WasteCategory.PET_BOTTLES;

    private String plasticCondition; // Clean & Dry, Slightly Contaminated, Dirty / Wet
    @Builder.Default
    private Boolean segregated = true;
    @Builder.Default
    private Integer numberOfBags = 1;
    @Builder.Default
    private Double estimatedWeight = 0.0; // kg
    @Builder.Default
    private Double actualWeight = 0.0; // kg

    @Builder.Default
    @Column(precision = 10, scale = 2)
    private BigDecimal pricePerKg = BigDecimal.ZERO;

    @Builder.Default
    @Column(precision = 10, scale = 2)
    private BigDecimal totalCost = BigDecimal.ZERO;

    @Builder.Default
    @Column(precision = 10, scale = 2)
    private BigDecimal plasticValue = BigDecimal.ZERO;

    @Builder.Default
    @Column(precision = 10, scale = 2)
    private BigDecimal serviceCharge = BigDecimal.ZERO;

    @Builder.Default
    @Column(precision = 10, scale = 2)
    private BigDecimal bonusIncentive = BigDecimal.ZERO;

    private String paymentMethod;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    private String payoutStatus; // Pending, Approved, Rejected
    private String transactionReference;

    private String scheduledDate;
    private String scheduledSlot;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PickupStatus status = PickupStatus.PENDING;

    private String assignedDriverId;
    private String assignedVehicleId;
    private LocalDateTime completedAt;

    @Builder.Default
    private Integer rewardPointsEarned = 0;
    private String greenCertificateNumber;

    private String batchNumber;
    private String recyclingCenter;
    private String recyclingStage;

    @Builder.Default
    private String source = "UNKNOWN";

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
