package com.aazhyorin.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Entity
@Table(name = "service_areas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class ServiceAreaEntity {

    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    private String code;

    @Column(length = 2048)
    private String description;

    @Column(nullable = false)
    @Builder.Default
    private String status = "Active";

    private String country;
    private String state;
    private String district;
    private String city;
    private String locality;
    private String pincode;
    private String zoneName;
    private String zone;

    private String assignedBranch;
    private String assignedWarehouse;

    @Builder.Default
    private Integer hubs = 0;

    @Builder.Default
    private Boolean deliveryAvailable = true;

    @Builder.Default
    private Boolean cylinderRefillAvailable = true;

    @Builder.Default
    private Boolean installationAvailable = true;

    @Builder.Default
    private Boolean maintenanceServiceAvailable = true;

    @Builder.Default
    private Boolean emergencyServiceAvailable = false;

    @Builder.Default
    private Boolean plasticCollectionEnabled = true;

    private Double deliveryCharge;
    private Double freeDeliveryThreshold;

    @Column(length = 2048)
    private String pincodesCovered;

    @Column(length = 2048)
    private String servicesOffered;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @JsonProperty("pincodesCovered")
    public void setPincodesCoveredAny(Object value) {
        if (value instanceof List) {
            this.pincodesCovered = ((List<?>) value).stream()
                    .map(Object::toString)
                    .collect(Collectors.joining(","));
        } else if (value != null) {
            this.pincodesCovered = value.toString();
        }
    }

    @JsonProperty("servicesOffered")
    public void setServicesOfferedAny(Object value) {
        if (value instanceof List) {
            this.servicesOffered = ((List<?>) value).stream()
                    .map(Object::toString)
                    .collect(Collectors.joining(","));
        } else if (value != null) {
            this.servicesOffered = value.toString();
        }
    }
}

