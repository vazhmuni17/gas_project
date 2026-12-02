package com.aazhyorin.backend.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "partner_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PartnerApplicationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String applicationNumber;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String mobileNumber;

    @Column(nullable = false)
    private String email;

    private String city;
    private String state;
    @Column(columnDefinition = "TEXT")
    private String address;
    private String area;
    private String zone;
    private String vehicleNumber;
    private String licenseNumber;
    private String aadhaarNumber;
    private String partnershipType;
    private String dateOfBirth;

    @Column(columnDefinition = "TEXT")
    private String aadhaarUrl;

    @Column(columnDefinition = "TEXT")
    private String businessDetails;

    @Column(columnDefinition = "TEXT")
    private String photoUrl;

    @Column(columnDefinition = "TEXT")
    private String licenseUrl;

    @Column(columnDefinition = "TEXT")
    private String rcUrl;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(length = 255)
    private String password;

    @Builder.Default
    private String status = "PENDING"; // PENDING, APPROVED, REJECTED

    @Builder.Default
    private String source = "UNKNOWN"; // WEBSITE, MOBILE_APP, UNKNOWN

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
