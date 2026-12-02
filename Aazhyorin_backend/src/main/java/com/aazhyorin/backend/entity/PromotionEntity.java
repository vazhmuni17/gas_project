package com.aazhyorin.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "promotions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PromotionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String title;

    private String type; // Festival Offers, Cashback, Referral, Coupon, Flash Sale

    @Column(unique = true)
    private String couponCode;

    private String discountType; // Percentage, Flat Rate, Buy 1 Get 1
    @Builder.Default
    private BigDecimal discountValue = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal minOrderValue = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal maxDiscount = BigDecimal.ZERO;

    @Builder.Default
    private Integer priority = 0;
    @Builder.Default
    private String status = "Active"; // Active, Inactive, Archived, Draft

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String termsAndConditions;

    private String bannerUrl;
    private String mobileBannerUrl;
    private String thumbnailUrl;

    private String startDate;
    private String endDate;
}
