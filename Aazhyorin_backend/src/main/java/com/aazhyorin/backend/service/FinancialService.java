package com.aazhyorin.backend.service;

import com.aazhyorin.backend.dto.FinancialSummaryDto;
import com.aazhyorin.backend.entity.PickupRequestEntity;
import com.aazhyorin.backend.entity.TransactionEntity;
import com.aazhyorin.backend.enums.PaymentMethod;
import com.aazhyorin.backend.enums.PaymentStatus;
import com.aazhyorin.backend.repository.PickupRequestRepository;
import com.aazhyorin.backend.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FinancialService {

    private final TransactionRepository transactionRepository;
    private final PickupRequestRepository pickupRequestRepository;

    @Transactional
    public FinancialSummaryDto getFinancialSummary() {
        // Ensure baseline transaction records are generated from existing pickup requests if DB is empty
        ensureDataSynchronized();

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime startOfWeek = LocalDate.now().minusDays(LocalDate.now().getDayOfWeek().getValue() - 1).atStartOfDay();
        LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();

        // 1. Overall Aggregated Totals
        BigDecimal totalRevenue = transactionRepository.sumInflowForAccount("ACCOUNT_PLATFORM");
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;

        BigDecimal totalPayouts = transactionRepository.sumOutflowForAccount("ACCOUNT_PLATFORM");
        if (totalPayouts == null) totalPayouts = BigDecimal.ZERO;

        BigDecimal netPlatformEarnings = totalRevenue.subtract(totalPayouts);
        BigDecimal currentPlatformBalance = netPlatformEarnings;

        // 2. Time Period Summaries (Day, Week, Month)
        FinancialSummaryDto.TimePeriodSummary dailySummary = buildTimePeriodSummary("Today", startOfDay, now);
        FinancialSummaryDto.TimePeriodSummary weeklySummary = buildTimePeriodSummary("This Week", startOfWeek, now);
        FinancialSummaryDto.TimePeriodSummary monthlySummary = buildTimePeriodSummary("This Month", startOfMonth, now);

        // 3. Account Summaries
        List<FinancialSummaryDto.AccountSummaryDto> accountSummaries = buildAccountSummaries();

        // 4. Crossover Transfers
        List<FinancialSummaryDto.CrossoverTransferDto> crossoverTransfers = buildCrossoverTransfers();

        // 5. Recent Transactions
        List<TransactionEntity> recentTransactions = transactionRepository.findTop20ByOrderByTimestampDesc();

        return FinancialSummaryDto.builder()
                .totalRevenue(totalRevenue)
                .totalPayouts(totalPayouts)
                .netPlatformEarnings(netPlatformEarnings)
                .currentPlatformBalance(currentPlatformBalance)
                .dailySummary(dailySummary)
                .weeklySummary(weeklySummary)
                .monthlySummary(monthlySummary)
                .accountSummaries(accountSummaries)
                .crossoverTransfers(crossoverTransfers)
                .recentTransactions(recentTransactions)
                .build();
    }

    private FinancialSummaryDto.TimePeriodSummary buildTimePeriodSummary(String name, LocalDateTime start, LocalDateTime end) {
        BigDecimal inflow = transactionRepository.sumAmountBetween(start, end);
        long count = transactionRepository.countBetween(start, end);
        BigDecimal outflow = transactionRepository.sumAmountByTypeAndBetween("Pickup Payout", start, end);
        if (inflow == null) inflow = BigDecimal.ZERO;
        if (outflow == null) outflow = BigDecimal.ZERO;

        return FinancialSummaryDto.TimePeriodSummary.builder()
                .periodName(name)
                .totalInflow(inflow)
                .totalOutflow(outflow)
                .netAmount(inflow.subtract(outflow))
                .transactionCount(count)
                .build();
    }

    private List<FinancialSummaryDto.AccountSummaryDto> buildAccountSummaries() {
        List<FinancialSummaryDto.AccountSummaryDto> list = new ArrayList<>();

        String[][] accounts = {
                {"ACCOUNT_CUSTOMER", "Customer Payments Ledger", "CUSTOMER_COLLECTION"},
                {"ACCOUNT_PLATFORM", "Aazhyorin Operational Main Ledger", "PLATFORM_OPERATIONS"},
                {"ACCOUNT_PARTNER", "Pickup Driver Payout Ledger", "PARTNER_PAYOUT"},
                {"ACCOUNT_RECYCLING", "Recycling Center Commercial Ledger", "RECYCLING_CENTER"}
        };

        for (String[] acc : accounts) {
            String code = acc[0];
            String name = acc[1];
            String type = acc[2];

            BigDecimal inflow = transactionRepository.sumInflowForAccount(code);
            BigDecimal outflow = transactionRepository.sumOutflowForAccount(code);
            if (inflow == null) inflow = BigDecimal.ZERO;
            if (outflow == null) outflow = BigDecimal.ZERO;

            BigDecimal balance = inflow.subtract(outflow);

            list.add(FinancialSummaryDto.AccountSummaryDto.builder()
                    .accountCode(code)
                    .accountName(name)
                    .accountType(type)
                    .totalInflow(inflow)
                    .totalOutflow(outflow)
                    .currentBalance(balance)
                    .build());
        }

        return list;
    }

    private List<FinancialSummaryDto.CrossoverTransferDto> buildCrossoverTransfers() {
        List<FinancialSummaryDto.CrossoverTransferDto> result = new ArrayList<>();
        List<Object[]> rawList = transactionRepository.findCrossoverTransfers();

        for (Object[] row : rawList) {
            String source = (String) row[0];
            String target = (String) row[1];
            String type = (String) row[2];
            BigDecimal amount = (BigDecimal) row[3];
            long count = ((Number) row[4]).longValue();

            result.add(FinancialSummaryDto.CrossoverTransferDto.builder()
                    .sourceAccount(source)
                    .targetAccount(target)
                    .transferType(type)
                    .totalAmount(amount)
                    .transactionCount(count)
                    .build());
        }

        return result;
    }

    @Transactional
    public synchronized void ensureDataSynchronized() {
        if (transactionRepository.count() > 0) {
            return;
        }

        List<PickupRequestEntity> pickups = pickupRequestRepository.findAll();
        for (PickupRequestEntity p : pickups) {
            recordPickupTransaction(p);
        }
    }

    @Transactional
    public void recordPickupTransaction(PickupRequestEntity p) {
        if (p == null) return;
        double weight = (p.getActualWeight() != null && p.getActualWeight() > 0)
                ? p.getActualWeight()
                : (p.getEstimatedWeight() != null && p.getEstimatedWeight() > 0)
                ? p.getEstimatedWeight()
                : 10.0;
        BigDecimal rate = (p.getPricePerKg() != null && p.getPricePerKg().compareTo(BigDecimal.ZERO) > 0)
                ? p.getPricePerKg()
                : BigDecimal.valueOf(15.00);

        BigDecimal amt = rate.multiply(BigDecimal.valueOf(weight));
        if (amt.compareTo(BigDecimal.ZERO) <= 0) {
            amt = BigDecimal.valueOf(330.00);
        }

        String pNumber = p.getPickupNumber() != null ? p.getPickupNumber() : p.getId();
        String refId = "REF-" + pNumber;
        String payoutRefId = "POUT-" + pNumber;

        // Customer Booking Payment Transaction
        if (!transactionRepository.existsByReferenceId(refId)) {
            TransactionEntity customerTxn = TransactionEntity.builder()
                    .transactionNumber("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .customerId(p.getCustomerId() != null ? p.getCustomerId() : "CUST-101")
                    .customerName(p.getCustomerName() != null ? p.getCustomerName() : "Customer")
                    .type("Booking Payment")
                    .amount(amt)
                    .sourceAccount("ACCOUNT_CUSTOMER")
                    .targetAccount("ACCOUNT_PLATFORM")
                    .method(PaymentMethod.UPI)
                    .status(PaymentStatus.COMPLETED)
                    .referenceId(refId)
                    .notes("Plastic waste pickup payment for " + pNumber)
                    .build();
            transactionRepository.save(customerTxn);
        }

        // Driver Collection Payout Transaction (70% Driver Share)
        if (!transactionRepository.existsByReferenceId(payoutRefId)) {
            BigDecimal payoutAmt = amt.multiply(BigDecimal.valueOf(0.70));
            TransactionEntity payoutTxn = TransactionEntity.builder()
                    .transactionNumber("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .customerId(p.getAssignedDriverId() != null ? p.getAssignedDriverId() : "PARTNER-DRIVER")
                    .customerName("Partner Driver (" + (p.getAssignedDriverId() != null ? p.getAssignedDriverId() : "Driver") + ")")
                    .type("Pickup Payout")
                    .amount(payoutAmt)
                    .sourceAccount("ACCOUNT_PLATFORM")
                    .targetAccount("ACCOUNT_PARTNER")
                    .method(PaymentMethod.BANK_TRANSFER)
                    .status(PaymentStatus.COMPLETED)
                    .referenceId(payoutRefId)
                    .notes("Driver payout commission for pickup " + pNumber)
                    .build();
            transactionRepository.save(payoutTxn);
        }
    }
}
