package com.aazhyorin.backend.entity;

import com.aazhyorin.backend.enums.UserRole;
import com.aazhyorin.backend.enums.UserStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true)
    private String employeeId;

    @Column(nullable = false)
    private String name;

    private String firstName;
    private String lastName;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String mobile;

    private String alternateMobile;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserStatus status;

    @Column(nullable = false)
    private String password;

    @Column(columnDefinition = "TEXT")
    private String avatar;
    private String dob;
    private String gender;

    // Address
    @Column(columnDefinition = "TEXT")
    private String addressLine1;
    @Column(columnDefinition = "TEXT")
    private String addressLine2;
    private String city;
    private String district;
    private String state;
    private String pincode;
    private String country;

    // Employment
    private String department;
    private String designation;
    private String branch;
    private String serviceArea;
    private String reportingManager;
    private String joiningDate;
    private String employmentType;

    // Security & Flags
    @Builder.Default
    private Boolean isLocked = false;
    @Builder.Default
    private Boolean twoFactorEnabled = false;
    @Builder.Default
    private Boolean forcePasswordChange = false;
    @Builder.Default
    private Integer sessionTimeout = 30; // minutes
    private String passwordExpiry;
    private LocalDateTime lastLogin;
    @Builder.Default
    private Integer loginCount = 0;
    @Builder.Default
    private Integer failedLoginAttempts = 0;

    // Notifications
    @Builder.Default
    private Boolean emailNotifications = true;
    @Builder.Default
    private Boolean smsNotifications = true;
    @Builder.Default
    private Boolean inAppNotifications = true;

    private String createdBy;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
