package com.aazhyorin.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "cylinder_products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CylinderProductEntity {

    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String size; // e.g. "5kg", "14.2kg", "19kg"

    @Column(nullable = false)
    private Double price;

    private Double deliveryCharge;

    @Column(length = 1000)
    private String description;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    @Column(length = 1000)
    private String features; // Comma separated or text

    @Builder.Default
    private Boolean available = true;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
