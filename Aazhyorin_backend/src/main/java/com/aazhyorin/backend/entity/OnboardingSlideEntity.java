package com.aazhyorin.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "onboarding_slides")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OnboardingSlideEntity {

    @Id
    private String id; // "slide_1", "slide_2", "slide_3"

    private Integer slideOrder; // 1, 2, 3
    private String title;

    @Column(columnDefinition = "TEXT")
    private String subtitle;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    private String iconName;
}
