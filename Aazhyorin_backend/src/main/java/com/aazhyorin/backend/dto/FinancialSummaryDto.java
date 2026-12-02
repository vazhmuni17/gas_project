package com.aazhyorin.backend.dto;

import com.aazhyorin.backend.entity.TransactionEntity;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FinancialSummaryDto {

    private BigDecimal totalRevenue;
    private BigDecimal totalPayouts;
    private BigDecimal netPlatformEarnings;
    private BigDecimal currentPlatformBalance;

    private TimePeriodSummary dailySummary;
    private TimePeriodSummary weeklySummary;
    private TimePeriodSummary monthlySummary;

    private List<AccountSummaryDto> accountSummaries;
    private List<CrossoverTransferDto> crossoverTransfers;
    private List<TransactionEntity> recentTransactions;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TimePeriodSummary {
        private String periodName;
        private BigDecimal totalInflow;
        private BigDecimal totalOutflow;
        private BigDecimal netAmount;
        private long transactionCount;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AccountSummaryDto {
        private String accountCode;
        private String accountName;
        private String accountType; // CUSTOMER_COLLECTION, PARTNER_PAYOUT, PLATFORM_OPERATIONS, RECYCLING_CENTER
        private BigDecimal totalInflow;
        private BigDecimal totalOutflow;
        private BigDecimal currentBalance;
        private long transactionCount;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CrossoverTransferDto {
        private String sourceAccount;
        private String targetAccount;
        private String transferType;
        private BigDecimal totalAmount;
        private long transactionCount;
    }
}
