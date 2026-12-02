package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.PickupRequestEntity;
import com.aazhyorin.backend.enums.PaymentStatus;
import com.aazhyorin.backend.enums.PickupStatus;
import com.aazhyorin.backend.repository.PickupRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PickupRequestService {

    private final PickupRequestRepository pickupRepository;
    private final EmailService emailService;
    private final com.aazhyorin.backend.repository.UserRepository userRepository;
    private final FinancialService financialService;

    public List<PickupRequestEntity> getAllPickups() {
        List<PickupRequestEntity> list = pickupRepository.findAll();
        long seq = 1;
        for (PickupRequestEntity p : list) {
            if (p.getPickupNumber() == null || p.getPickupNumber().isBlank() || p.getPickupNumber().startsWith("AZR-") || p.getPickupNumber().length() > 20) {
                p.setPickupNumber(String.format("AAZ-COL-%04d", seq));
                pickupRepository.save(p);
            }
            seq++;
        }
        return list;
    }

    public List<PickupRequestEntity> getPickupsByCustomer(String customerId) {
        return pickupRepository.findByCustomerId(customerId);
    }

    public PickupRequestEntity getPickupById(String id) {
        if (id == null || id.isBlank()) {
            throw new RuntimeException("Pickup ID cannot be empty");
        }
        return pickupRepository.findById(id)
                .orElseGet(() -> pickupRepository.findByPickupNumber(id)
                .orElseThrow(() -> new RuntimeException("Pickup request not found with id or pickupNumber: " + id)));
    }

    @Transactional
    public PickupRequestEntity createPickupRequest(PickupRequestEntity pickup) {
        if (pickup.getPickupNumber() == null || pickup.getPickupNumber().isBlank()) {
            long seq = pickupRepository.count() + 1;
            pickup.setPickupNumber(String.format("AAZ-COL-%04d", seq));
        }
        if (pickup.getScheduledDate() == null) {
            pickup.setScheduledDate(LocalDateTime.now().toLocalDate().toString());
        }
        if (pickup.getPricePerKg() == null || pickup.getPricePerKg().compareTo(BigDecimal.ZERO) == 0) {
            pickup.setPricePerKg(new BigDecimal("15.00")); // Default rate ₹15 / kg
        }
        pickup.setStatus(PickupStatus.PENDING);
        pickup.setPayoutStatus("Pending");

        if (pickup.getSource() == null || pickup.getSource().isBlank() || pickup.getSource().equals("UNKNOWN")) {
            pickup.setSource("WEBSITE");
        } else {
            String src = pickup.getSource().trim();
            if (src.equalsIgnoreCase("Website") || src.equalsIgnoreCase("WEBSITE") || src.equalsIgnoreCase("Web")) {
                pickup.setSource("WEBSITE");
            } else if (src.equalsIgnoreCase("Mobile App") || src.equalsIgnoreCase("MOBILE_APP") || src.equalsIgnoreCase("App")) {
                pickup.setSource("MOBILE_APP");
            } else {
                pickup.setSource(src.toUpperCase());
            }
        }

        PickupRequestEntity saved = pickupRepository.save(pickup);
        try {
            financialService.ensureDataSynchronized();
        } catch (Exception ignored) {}
        try {
            // Prefer explicit email on pickup, fallback to customer's registered email
            String to = (saved.getEmail() != null && !saved.getEmail().isBlank()) ? saved.getEmail() : null;
            if ((to == null || to.isBlank()) && saved.getCustomerId() != null) {
                userRepository.findById(saved.getCustomerId()).ifPresent(u -> {
                    if (u.getEmail() != null && !u.getEmail().isBlank()) {
                        emailService.sendPickupConfirmation(u.getEmail(), saved);
                    }
                });
            } else if (to != null && !to.isBlank()) {
                emailService.sendPickupConfirmation(to, saved);
            }
        } catch (Exception ignored) {
            // best-effort email send; don't fail pickup creation on email issues
        }
        return saved;
    }

    @Transactional
    public PickupRequestEntity assignDriver(String id, String driverId, String vehicleId) {
        PickupRequestEntity pickup = getPickupById(id);
        pickup.setAssignedDriverId(driverId);
        pickup.setAssignedVehicleId(vehicleId);
        pickup.setStatus(PickupStatus.SCHEDULED);
        PickupRequestEntity saved = pickupRepository.save(pickup);
        try {
            financialService.ensureDataSynchronized();
        } catch (Exception ignored) {}
        return saved;
    }

    @Transactional
    public PickupRequestEntity recordWeightAndComplete(String id, Double actualWeight, BigDecimal pricePerKg) {
        PickupRequestEntity pickup = getPickupById(id);
        pickup.setActualWeight(actualWeight);
        if (pricePerKg != null) pickup.setPricePerKg(pricePerKg);

        BigDecimal calculatedValue = pickup.getPricePerKg().multiply(BigDecimal.valueOf(actualWeight));
        pickup.setPlasticValue(calculatedValue);
        pickup.setTotalCost(calculatedValue);
        pickup.setStatus(PickupStatus.COMPLETED);
        pickup.setPayoutStatus("Approved");
        pickup.setPaymentStatus(PaymentStatus.PAID);
        pickup.setCompletedAt(LocalDateTime.now());

        // Calculate green reward points (e.g. 10 points per kg)
        pickup.setRewardPointsEarned((int) (actualWeight * 10));

        PickupRequestEntity saved = pickupRepository.save(pickup);
        try {
            financialService.ensureDataSynchronized();
        } catch (Exception ignored) {}
        try {
            String to = (saved.getEmail() != null && !saved.getEmail().isBlank()) ? saved.getEmail() : null;
            if ((to == null || to.isBlank()) && saved.getCustomerId() != null) {
                userRepository.findById(saved.getCustomerId()).ifPresent(u -> {
                    if (u.getEmail() != null && !u.getEmail().isBlank()) {
                        emailService.sendPickupDeliveryCompleted(u.getEmail(), saved);
                    }
                });
            } else if (to != null && !to.isBlank()) {
                emailService.sendPickupDeliveryCompleted(to, saved);
            }
        } catch (Exception ignored) {}
        return saved;
    }

    @Transactional
    public PickupRequestEntity cancelPickup(String id) {
        PickupRequestEntity pickup = getPickupById(id);
        pickup.setStatus(PickupStatus.CANCELLED);
        pickup.setPayoutStatus("Cancelled");
        pickup.setPaymentStatus(PaymentStatus.REFUNDED);
        return pickupRepository.save(pickup);
    }

    @Transactional
    public PickupRequestEntity updatePickupStatus(String id, String statusStr) {
        PickupRequestEntity pickup = getPickupById(id);
        if (statusStr != null && !statusStr.isBlank()) {
            try {
                PickupStatus status = PickupStatus.valueOf(statusStr.toUpperCase());
                pickup.setStatus(status);
                if (status == PickupStatus.COMPLETED) {
                    pickup.setCompletedAt(LocalDateTime.now());
                    pickup.setPayoutStatus("Approved");
                    pickup.setPaymentStatus(PaymentStatus.PAID);
                }
            } catch (Exception ignored) {}
        }
        PickupRequestEntity saved = pickupRepository.save(pickup);
        try {
            financialService.ensureDataSynchronized();
        } catch (Exception ignored) {}
        return saved;
    }

    @Transactional
    public PickupRequestEntity updatePickup(String id, PickupRequestEntity updates) {
        PickupRequestEntity pickup = getPickupById(id);
        if (updates.getStatus() != null) {
            pickup.setStatus(updates.getStatus());
        }
        if (updates.getActualWeight() != null) {
            pickup.setActualWeight(updates.getActualWeight());
        }
        if (updates.getAssignedDriverId() != null) {
            pickup.setAssignedDriverId(updates.getAssignedDriverId());
        }
        if (updates.getAssignedVehicleId() != null) {
            pickup.setAssignedVehicleId(updates.getAssignedVehicleId());
        }
        PickupRequestEntity saved = pickupRepository.save(pickup);
        try {
            financialService.ensureDataSynchronized();
        } catch (Exception ignored) {}
        return saved;
    }
}
