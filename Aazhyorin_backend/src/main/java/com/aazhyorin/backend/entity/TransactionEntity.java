package com.aazhyorin.backend.entity;

import com.aazhyorin.backend.enums.PaymentMethod;
import com.aazhyorin.backend.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String transactionNumber;

    private String customerId;
    private String customerName;

    private String type; // Booking Payment, Pickup Payout, Subscription, Wallet Topup, Refund

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal amount;

    private String sourceAccount; // e.g. ACCOUNT_CUSTOMER, ACCOUNT_PLATFORM
    private String targetAccount; // e.g. ACCOUNT_PARTNER, ACCOUNT_RECYCLING

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private PaymentMethod method = PaymentMethod.CARD;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private PaymentStatus status = PaymentStatus.COMPLETED;

    private String referenceId;
    private String invoiceId;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime timestamp;
}
