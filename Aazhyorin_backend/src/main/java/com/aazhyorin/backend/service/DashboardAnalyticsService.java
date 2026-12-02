package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.ConnectionApplicationEntity;
import com.aazhyorin.backend.entity.ConnectionApplicationEntity;
import com.aazhyorin.backend.enums.BookingStatus;
import com.aazhyorin.backend.enums.ConnectionStatus;
import com.aazhyorin.backend.repository.ConnectionApplicationRepository;
import com.aazhyorin.backend.repository.CustomerRepository;
import com.aazhyorin.backend.repository.CylinderBookingRepository;
import com.aazhyorin.backend.repository.PickupRequestRepository;
import com.aazhyorin.backend.repository.TransactionRepository;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardAnalyticsService {

    private final CustomerRepository customerRepository;
    private final ConnectionApplicationRepository connectionRepository;
    private final CylinderBookingRepository bookingRepository;
    private final PickupRequestRepository pickupRepository;
    private final TransactionRepository transactionRepository;

    @Data
    @Builder
    public static class AnalyticsOverview {
        private long totalCustomers;
        private long activeConnections;
        private long totalCylinderBookings;
        private long pendingBookings;
        private long totalPlasticPickups;
        private double totalPlasticWeightKg;
        private BigDecimal totalRevenue;
        private java.util.List<WeeklyVisitorView> weeklyVisitorViews;
        private java.util.List<QueryDistributionItem> formQueryDistribution;
        private java.util.List<WasteCollectionStat> wasteCollectionStats;
        private String formQueryEngineStatus;
    }

    @Data
    @Builder
    public static class WasteCollectionStat {
        private String category;
        private double weight;
        private double co2Saved;
        private String color;
    }

    @Data
    @Builder
    public static class WeeklyVisitorView {
        private String day;
        private long count;
    }

    @Data
    @Builder
    public static class QueryDistributionItem {
        private String label;
        private long count;
    }

    public AnalyticsOverview getOverview() {
        long totalCustomers = customerRepository.count();
        long activeConnections = connectionRepository.findByStatus(ConnectionStatus.CONNECTION_COMPLETED).size();
        long totalBookings = bookingRepository.count();
        long pendingBookings = bookingRepository.findByStatus(BookingStatus.RECEIVED).size();
        long totalPickups = pickupRepository.count();

        java.util.List<com.aazhyorin.backend.entity.PickupRequestEntity> allPickups = pickupRepository.findAll();

        double totalPlasticWeightKg = allPickups.stream()
                .mapToDouble(p -> p.getActualWeight() != null && p.getActualWeight() > 0 ? p.getActualWeight() : (p.getEstimatedWeight() != null ? p.getEstimatedWeight() : 0.0))
                .sum();

        java.util.Map<String, Double> categoryWeights = new java.util.HashMap<>();
        categoryWeights.put("PET Bottles", 0.0);
        categoryWeights.put("Hard Plastics", 0.0);
        categoryWeights.put("LDPE Films", 0.0);
        categoryWeights.put("Mixed Plastics", 0.0);

        for (var p : allPickups) {
            String catName = p.getWasteCategory() != null ? p.getWasteCategory().name() : "MIXED_PLASTICS";
            double weight = p.getActualWeight() != null && p.getActualWeight() > 0 ? p.getActualWeight() : (p.getEstimatedWeight() != null ? p.getEstimatedWeight() : 10.0);
            if (catName.contains("PET")) {
                categoryWeights.put("PET Bottles", categoryWeights.get("PET Bottles") + weight);
            } else if (catName.contains("CONTAINER") || catName.contains("HARD")) {
                categoryWeights.put("Hard Plastics", categoryWeights.get("Hard Plastics") + weight);
            } else if (catName.contains("LDPE") || catName.contains("FILM")) {
                categoryWeights.put("LDPE Films", categoryWeights.get("LDPE Films") + weight);
            } else {
                categoryWeights.put("Mixed Plastics", categoryWeights.get("Mixed Plastics") + weight);
            }
        }

        java.util.List<WasteCollectionStat> wasteCollectionStats = java.util.List.of(
                WasteCollectionStat.builder().category("PET Bottles").weight(categoryWeights.get("PET Bottles")).co2Saved(categoryWeights.get("PET Bottles") * 800).color("#10B981").build(),
                WasteCollectionStat.builder().category("Hard Plastics").weight(categoryWeights.get("Hard Plastics")).co2Saved(categoryWeights.get("Hard Plastics") * 800).color("#3B82F6").build(),
                WasteCollectionStat.builder().category("LDPE Films").weight(categoryWeights.get("LDPE Films")).co2Saved(categoryWeights.get("LDPE Films") * 800).color("#8B5CF6").build(),
                WasteCollectionStat.builder().category("Mixed Plastics").weight(categoryWeights.get("Mixed Plastics")).co2Saved(categoryWeights.get("Mixed Plastics") * 800).color("#F59E0B").build()
        );

        BigDecimal totalRevenue = transactionRepository.findAll().stream()
                .map(t -> t.getAmount() != null ? t.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        java.time.LocalDate today = java.time.LocalDate.now();
        java.time.LocalDate weekStart = today.minusDays(6);
        java.util.Map<java.time.DayOfWeek, Long> visitorCounts = new java.util.HashMap<>();
        java.util.List<java.time.LocalDate> last7Days = new java.util.ArrayList<>();
        for (int i = 0; i < 7; i++) {
            last7Days.add(weekStart.plusDays(i));
        }

        java.util.stream.Stream<java.time.LocalDate> connectionDates = connectionRepository.findAll().stream()
                .map(ConnectionApplicationEntity::getCreatedAt)
                .filter(java.util.Objects::nonNull)
                .map(java.time.LocalDateTime::toLocalDate)
                .filter(date -> !date.isBefore(weekStart) && !date.isAfter(today));

        java.util.stream.Stream<java.time.LocalDate> ticketDates = allPickups.stream()
                .map(com.aazhyorin.backend.entity.PickupRequestEntity::getCreatedAt)
                .filter(java.util.Objects::nonNull)
                .map(java.time.LocalDateTime::toLocalDate)
                .filter(date -> !date.isBefore(weekStart) && !date.isAfter(today));

        java.util.Map<java.time.DayOfWeek, Long> connectionDayCounts = connectionDates
                .collect(java.util.stream.Collectors.groupingBy(java.time.LocalDate::getDayOfWeek, java.util.stream.Collectors.counting()));
        java.util.Map<java.time.DayOfWeek, Long> ticketDayCounts = ticketDates
                .collect(java.util.stream.Collectors.groupingBy(java.time.LocalDate::getDayOfWeek, java.util.stream.Collectors.counting()));

        for (java.time.DayOfWeek day : java.time.DayOfWeek.values()) {
            long count = connectionDayCounts.getOrDefault(day, 0L) + ticketDayCounts.getOrDefault(day, 0L);
            visitorCounts.put(day, count);
        }

        java.util.List<WeeklyVisitorView> weeklyVisitorViews = new java.util.ArrayList<>();
        java.util.List<String> weekDays = java.util.List.of("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun");
        java.util.List<java.time.DayOfWeek> dayOrder = java.util.List.of(
                java.time.DayOfWeek.MONDAY,
                java.time.DayOfWeek.TUESDAY,
                java.time.DayOfWeek.WEDNESDAY,
                java.time.DayOfWeek.THURSDAY,
                java.time.DayOfWeek.FRIDAY,
                java.time.DayOfWeek.SATURDAY,
                java.time.DayOfWeek.SUNDAY
        );
        for (int i = 0; i < dayOrder.size(); i++) {
            weeklyVisitorViews.add(WeeklyVisitorView.builder()
                    .day(weekDays.get(i))
                    .count(visitorCounts.getOrDefault(dayOrder.get(i), 0L))
                    .build());
        }

        java.util.Map<String, Long> queryCategoryCounts = allPickups.stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        p -> p.getWasteCategory() != null ? p.getWasteCategory().name() : "Uncategorized",
                        java.util.stream.Collectors.counting()));

        java.util.List<QueryDistributionItem> queryDistribution = queryCategoryCounts.entrySet().stream()
                .map(entry -> QueryDistributionItem.builder()
                        .label(entry.getKey())
                        .count(entry.getValue())
                        .build())
                .sorted((a, b) -> Long.compare(b.getCount(), a.getCount()))
                .toList();

        return AnalyticsOverview.builder()
                .totalCustomers(totalCustomers)
                .activeConnections(activeConnections)
                .totalCylinderBookings(totalBookings)
                .pendingBookings(pendingBookings)
                .totalPlasticPickups(totalPickups)
                .totalPlasticWeightKg(totalPlasticWeightKg)
                .totalRevenue(totalRevenue)
                .weeklyVisitorViews(weeklyVisitorViews)
                .formQueryDistribution(queryDistribution)
                .wasteCollectionStats(wasteCollectionStats)
                .formQueryEngineStatus("Live DB Query Engine")
                .build();
    }
}
