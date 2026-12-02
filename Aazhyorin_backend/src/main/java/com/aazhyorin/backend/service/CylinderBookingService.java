package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.CylinderBookingEntity;
import com.aazhyorin.backend.enums.BookingStatus;
import com.aazhyorin.backend.enums.PaymentStatus;
import com.aazhyorin.backend.repository.CylinderBookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CylinderBookingService {

    private final CylinderBookingRepository bookingRepository;
    private final EmailService emailService;
    private final com.aazhyorin.backend.repository.UserRepository userRepository;

    public List<CylinderBookingEntity> getAllBookings() {
        return bookingRepository.findAll();
    }

    public List<CylinderBookingEntity> getBookingsByCustomer(String customerId) {
        return bookingRepository.findByCustomerId(customerId);
    }

    public CylinderBookingEntity getBookingById(String id) {
        return bookingRepository.findById(id)
                .orElseGet(() -> bookingRepository.findByBookingNumber(id)
                .orElseThrow(() -> new RuntimeException("Cylinder booking not found with id: " + id)));
    }

    @Transactional
    public CylinderBookingEntity createBooking(CylinderBookingEntity booking) {
        if (booking.getCustomerId() == null || booking.getCustomerId().isBlank()) {
            booking.setCustomerId("CUST-GUEST-" + System.currentTimeMillis() % 10000);
        }
        if (booking.getCustomerName() == null || booking.getCustomerName().isBlank()) {
            booking.setCustomerName("Guest Customer");
        }
        if (booking.getBookingNumber() == null || booking.getBookingNumber().isBlank()) {
            long seq = bookingRepository.count() + 1;
            booking.setBookingNumber(com.aazhyorin.backend.util.ReferenceIdUtil.generateReferenceId("RF", booking.getDeliveryCity(), seq));
        }
        if (booking.getBookingDate() == null || booking.getBookingDate().isBlank()) {
            booking.setBookingDate(LocalDateTime.now().toLocalDate().toString());
        }
        if (booking.getStatus() == null) {
            booking.setStatus(BookingStatus.RECEIVED);
        }
        if (booking.getPaymentStatus() == null) {
            booking.setPaymentStatus(PaymentStatus.PENDING);
        }
        if (booking.getPaymentMode() == null || booking.getPaymentMode().isBlank()) {
            booking.setPaymentMode("Cash on Delivery");
        }
        if (booking.getQuantity() == null || booking.getQuantity() < 1) {
            booking.setQuantity(1);
        }

        // Generate 4-digit OTP for delivery verification
        if (booking.getOtp() == null || booking.getOtp().isBlank()) {
            booking.setOtp(String.format("%04d", new Random().nextInt(10000)));
        }
        booking.setOtpVerified(false);
        booking.setStatus(BookingStatus.RECEIVED);
        booking.setRefillStage("Booking Received");

        if (booking.getSource() == null || booking.getSource().isBlank() || booking.getSource().equals("UNKNOWN")) {
            if (booking.getBookingChannel() != null && !booking.getBookingChannel().isBlank()) {
                if (booking.getBookingChannel().equalsIgnoreCase("App") || booking.getBookingChannel().equalsIgnoreCase("Mobile App")) {
                    booking.setSource("MOBILE_APP");
                } else {
                    booking.setSource("WEBSITE");
                }
            } else {
                booking.setSource("WEBSITE");
            }
        } else {
            String src = booking.getSource().trim();
            if (src.equalsIgnoreCase("Website") || src.equalsIgnoreCase("WEBSITE") || src.equalsIgnoreCase("Web")) {
                booking.setSource("WEBSITE");
            } else if (src.equalsIgnoreCase("Mobile App") || src.equalsIgnoreCase("MOBILE_APP") || src.equalsIgnoreCase("App")) {
                booking.setSource("MOBILE_APP");
            } else {
                booking.setSource(src.toUpperCase());
            }
        }
        if (booking.getBookingChannel() == null || booking.getBookingChannel().isBlank()) {
            booking.setBookingChannel(booking.getSource().equals("MOBILE_APP") ? "App" : "Web");
        }

        CylinderBookingEntity saved = bookingRepository.save(booking);
        try {
            String to = (saved.getEmail() != null && !saved.getEmail().isBlank()) ? saved.getEmail() : null;
            if ((to == null || to.isBlank()) && saved.getCustomerId() != null && !saved.getCustomerId().isBlank()) {
                userRepository.findById(saved.getCustomerId()).ifPresent(u -> {
                    if (u.getEmail() != null && !u.getEmail().isBlank()) {
                        emailService.sendCylinderBookingConfirmation(u.getEmail(), saved);
                    }
                });
            } else if (to != null && !to.isBlank()) {
                emailService.sendCylinderBookingConfirmation(to, saved);
            }
        } catch (Exception ignored) {
            // best-effort email send; don't fail the booking on email issues
        }
        return saved;
    }

    @Transactional
    public CylinderBookingEntity assignDriver(String id, String driverId, String vehicleId) {
        CylinderBookingEntity booking = getBookingById(id);
        booking.setAssignedDriverId(driverId);
        booking.setAssignedVehicleId(vehicleId);
        booking.setStatus(BookingStatus.ASSIGNED);
        booking.setRefillStage("Delivery Assigned");
        return bookingRepository.save(booking);
    }

    @Transactional
    public CylinderBookingEntity verifyBooking(String id) {
        CylinderBookingEntity booking = getBookingById(id);
        booking.setRefillStage("Verification");
        booking.setStatus(BookingStatus.RECEIVED);
        CylinderBookingEntity saved = bookingRepository.save(booking);
        triggerBookingVerificationEmail(saved);
        return saved;
    }

    @Transactional
    public CylinderBookingEntity updateRefillStage(String id, String refillStage) {
        CylinderBookingEntity booking = getBookingById(id);
        booking.setRefillStage(refillStage);
        if (refillStage.equalsIgnoreCase("Verification") || refillStage.equalsIgnoreCase("Approved")) {
            booking.setStatus(BookingStatus.RECEIVED);
        } else if (refillStage.equalsIgnoreCase("Delivery Assigned")) {
            booking.setStatus(BookingStatus.ASSIGNED);
        } else if (refillStage.equalsIgnoreCase("Out for Delivery")) {
            booking.setStatus(BookingStatus.OUT_FOR_DELIVERY);
        } else if (refillStage.equalsIgnoreCase("Refill Completed") || refillStage.equalsIgnoreCase("Delivered")) {
            booking.setStatus(BookingStatus.DELIVERED);
            booking.setPaymentStatus(PaymentStatus.PAID);
        }

        CylinderBookingEntity saved = bookingRepository.save(booking);
        if (refillStage.equalsIgnoreCase("Verification") || refillStage.equalsIgnoreCase("Approved")) {
            triggerBookingVerificationEmail(saved);
        }
        return saved;
    }

    private void triggerBookingVerificationEmail(CylinderBookingEntity booking) {
        try {
            String to = (booking.getEmail() != null && !booking.getEmail().isBlank()) ? booking.getEmail() : null;
            if ((to == null || to.isBlank()) && booking.getCustomerId() != null && !booking.getCustomerId().isBlank()) {
                userRepository.findById(booking.getCustomerId()).ifPresent(u -> {
                    if (u.getEmail() != null && !u.getEmail().isBlank()) {
                        emailService.sendCylinderVerificationApproved(u.getEmail(), booking);
                    }
                });
            } else if (to != null && !to.isBlank()) {
                emailService.sendCylinderVerificationApproved(to, booking);
            }
        } catch (Exception ignored) {}
    }

    @Transactional
    public CylinderBookingEntity verifyOtpAndCompleteDelivery(String id, String otp, String remarks) {
        CylinderBookingEntity booking = getBookingById(id);
        if (!booking.getOtp().equals(otp)) {
            throw new RuntimeException("Invalid delivery OTP code");
        }
        booking.setOtpVerified(true);
        booking.setStatus(BookingStatus.DELIVERED);
        booking.setPaymentStatus(PaymentStatus.PAID);
        booking.setRefillStage("Filled Cylinder Delivered");
        booking.setDeliveryDate(LocalDateTime.now().toString());
        if (remarks != null) booking.setDeliveryRemarks(remarks);

        CylinderBookingEntity saved = bookingRepository.save(booking);
        triggerBookingVerificationEmail(saved);
        return saved;
    }

    @Transactional
    public CylinderBookingEntity cancelBooking(String id) {
        CylinderBookingEntity booking = getBookingById(id);
        booking.setStatus(BookingStatus.CANCELLED);
        booking.setPaymentStatus(PaymentStatus.REFUNDED);
        booking.setRefillStage("Cancelled");
        return bookingRepository.save(booking);
    }

    @Transactional
    public CylinderBookingEntity updatePaymentStatus(String id, String paymentStatusStr, String paymentMode, String paymentReference) {
        CylinderBookingEntity booking = getBookingById(id);
        if (paymentStatusStr != null && !paymentStatusStr.isBlank()) {
            try {
                booking.setPaymentStatus(PaymentStatus.valueOf(paymentStatusStr.toUpperCase().trim()));
            } catch (IllegalArgumentException e) {
                booking.setPaymentStatus(PaymentStatus.PAID);
            }
        } else {
            booking.setPaymentStatus(PaymentStatus.PAID);
        }
        if (paymentMode != null && !paymentMode.isBlank()) {
            booking.setPaymentMode(paymentMode);
        }
        if (paymentReference != null && !paymentReference.isBlank()) {
            booking.setPaymentReference(paymentReference);
        }
        return bookingRepository.save(booking);
    }
}
