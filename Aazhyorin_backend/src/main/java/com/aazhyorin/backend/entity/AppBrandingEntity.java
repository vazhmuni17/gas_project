package com.aazhyorin.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "app_branding")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppBrandingEntity {

    @Id
    private String id; // "main_branding"

    @Column(columnDefinition = "TEXT")
    private String appLogoUrl;

    private String brandName;
    private String brandSubtext;

    @Column(columnDefinition = "TEXT")
    private String splashTagline;
}
