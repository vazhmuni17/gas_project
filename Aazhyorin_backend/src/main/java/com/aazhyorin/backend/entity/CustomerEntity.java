package com.aazhyorin.backend.entity;

import com.aazhyorin.backend.enums.CustomerType;
import com.aazhyorin.backend.enums.UserStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "customers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CustomerType customerType = CustomerType.DOMESTIC;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String phone;

    private String alternatePhone;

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
    @Column(nullable = false)
    private UserStatus status = UserStatus.ACTIVE;

    private String joinedDate;

    @Column(unique = true)
    private String referralCode;

    private String referredBy;
    @Builder.Default
    private Integer referralCount = 0;

    @Builder.Default
    @Column(precision = 10, scale = 2)
    private BigDecimal walletBalance = BigDecimal.ZERO;

    private String assignedSalesExecutive;

    @Column(columnDefinition = "TEXT")
    private String notes;

    // Domestic fields
    private String aadhaarNumber;
    private String dob;
    private String occupation;
    private Integer familyMembers;
    private String preferredDeliveryTime;
    private String cylinderType;
    private String cylinderCapacity;
    @Builder.Default
    private Integer currentActiveCylinders = 0;
    @Builder.Default
    private BigDecimal depositAmount = BigDecimal.ZERO;

    // Commercial fields
    private String businessName;
    private String businessType;
    private String gstNumber;
    private String panNumber;
    private String tradeLicenseNumber;
    private String contactPerson;
    private String designation;
    @Column(columnDefinition = "TEXT")
    private String officeAddress;
    @Column(columnDefinition = "TEXT")
    private String deliveryAddress;
    @Builder.Default
    private BigDecimal creditLimit = BigDecimal.ZERO;
    private String paymentTerms;
    private Integer monthlyCylinderRequirement;
    private String billingCycle;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
