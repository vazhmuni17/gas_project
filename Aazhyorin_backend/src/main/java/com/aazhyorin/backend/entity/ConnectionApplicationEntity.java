package com.aazhyorin.backend.entity;

import com.aazhyorin.backend.enums.ConnectionStatus;
import com.aazhyorin.backend.enums.CustomerType;
import com.aazhyorin.backend.enums.PaymentStatus;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "connection_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConnectionApplicationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String applicationNumber;

    @Column(nullable = false)
    private String applicantName;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String phone;

    private String alternatePhone;

    @Column(columnDefinition = "TEXT")
    private String address;

    private String city;
    private String district;
    private String state;
    private String pincode;
    private String area;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CustomerType customerType = CustomerType.DOMESTIC;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ConnectionStatus status = ConnectionStatus.SUBMITTED;

    private String assignedSalesExecutive;

    private String rejectionReason;
    private String rejectedBy;
    private LocalDateTime rejectedDate;

    // Domestic fields
    private String aadhaarNumber;
    private String dob;
    private String occupation;
    private String cylinderCapacity;
    @Builder.Default
    private Integer cylinderQuantity = 1;
    @Builder.Default
    private Boolean regulatorRequired = true;
    @Builder.Default
    private Boolean stoveRequired = false;
    private String preferredInstallationDate;

    // Commercial fields
    private String businessName;
    private String businessType;
    private String gstNumber;
    private String tradeLicenseNumber;
    private String panNumber;
    private String contactPerson;
    private String designation;
    private Integer monthlyConsumption;
    private String deliveryFrequency;
    private BigDecimal creditRequirement;

    // Payment fields
    @Builder.Default
    private BigDecimal securityDeposit = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal connectionCharges = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal regulatorCharges = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal accessoriesCharges = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal totalAmount = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal amountPaid = BigDecimal.ZERO;
    private String paymentMethod;
    private String paymentReference;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;
    private LocalDateTime paidDate;

    // Installation details
    private String installationDate;
    private String installationTime;
    private String assignedTechnician;
    private String assignedVehicle;
    private String deliveryExecutive;
    private String installationStatus;

    private String appliedDate;

    @Builder.Default
    private String source = "UNKNOWN";

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @JsonProperty("name")
    public String getName() {
        return applicantName;
    }

    @JsonProperty("name")
    public void setName(String name) {
        this.applicantName = name;
    }

    @JsonProperty("customerName")
    public void setCustomerName(String customerName) {
        if (this.applicantName == null || this.applicantName.isBlank()) {
            this.applicantName = customerName;
        }
    }

    @JsonProperty("mobileNumber")
    public void setMobileNumber(String mobileNumber) {
        if (this.phone == null || this.phone.isBlank()) {
            this.phone = mobileNumber;
        }
    }

    @JsonProperty("connectionType")
    public void setConnectionType(String connectionType) {
        if (connectionType != null) {
            try {
                this.customerType = CustomerType.valueOf(connectionType.toUpperCase());
            } catch (Exception ignored) {}
        }
    }

    @JsonProperty("cylinderCount")
    public void setCylinderCount(Object cylinderCount) {
        if (cylinderCount != null) {
            try {
                String str = cylinderCount.toString().replaceAll("[^0-9]", "");
                if (!str.isBlank()) {
                    this.cylinderQuantity = Integer.parseInt(str);
                }
            } catch (Exception ignored) {}
        }
    }

    @JsonProperty("addressLine1")
    public void setAddressLine1(String addressLine1) {
        if (this.address == null || this.address.isBlank()) {
            this.address = addressLine1;
        }
    }
}
