package com.aazhyorin.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "cylinder_inventory")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CylinderInventoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String cylinderId; // e.g. "CYL-10021"

    private String serialNumber; // e.g. "QR-LPG-88219"
    private String cylinderType; // e.g. "EcoFuel 12 KG", "EcoFuel 14.2 KG"
    private String capacity; // e.g. "12 KG", "14.2 KG"
    
    private String status; // AVAILABLE, RESERVED, ASSIGNED, IN_TRANSIT, DELIVERED, EMPTY, RETURNED, DAMAGED, MAINTENANCE

    private String assignedPartnerId;
    private String assignedPartnerName;

    private String lastDeliveryDate;
    private String lastInspectionDate;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
