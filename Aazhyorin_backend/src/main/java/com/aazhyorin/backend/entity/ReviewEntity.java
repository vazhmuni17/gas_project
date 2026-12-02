package com.aazhyorin.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String customerId;
    private String customerName;
    private String customerAvatar;

    private Integer rating; // 1–5

    @Column(columnDefinition = "TEXT")
    private String reviewText;

    @Column(columnDefinition = "TEXT")
    private String adminReply;

    private String category; // e.g. "Delivery", "Support", "Product"
    private String status;   // "Published", "Flagged", "Removed", "Pending"
    private String sentiment; // "Positive", "Neutral", "Negative"
    private String platform; // "Mobile App", "Web", "Google"

    @Builder.Default
    private String source = "UNKNOWN";

    private Boolean verified;
    private Boolean helpful;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime repliedAt;
}
