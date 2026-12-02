package com.aazhyorin.backend.entity;

import com.aazhyorin.backend.enums.VehicleStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "vehicles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VehicleEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String plateNumber;

    private String model;
    private String type; // Waste Compactor, Dumper Truck, Electric Pickup, Cylinder Carrier

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VehicleStatus status = VehicleStatus.ACTIVE;

    @Builder.Default
    private Integer fuelLevel = 100; // %
    private String maintenanceDue;
    private String insuranceExpiry;

    private Double lat;
    private Double lng;
    private String currentDriverId;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
