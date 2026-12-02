package com.aazhyorin.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "service_engineers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceEngineerEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String name;
    private String phone;
    private String email;

    private String specialty;   // e.g. "LPG Installation", "Leak Repair", "Meter Calibration"
    private String status;      // "Available", "On Job", "Off Duty", "On Leave"
    private String zone;        // Service zone/area
    private String vehicleId;

    private Integer completedJobs;
    private Integer pendingJobs;
    private Double rating;

    private String licenseNumber;
    private String certifications;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime joinedAt;
}
