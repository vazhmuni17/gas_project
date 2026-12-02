package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.UserEntity;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:info@aazhyorin.com}")
    private String fromAddress;

    @Async
    public void sendWelcomeEmail(UserEntity user) {
        if (user == null || user.getEmail() == null || user.getEmail().isBlank()) return;

        String registrationDate = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));

        String subject = "Welcome to Aazhyorin Cleantech 🌱";
        log.info("Submitting welcome email to {}", user.getEmail());

        String body = String.join("\n",
                String.format("Dear %s,", user.getName() != null ? user.getName() : "Customer"),
                "",
                "Welcome to Aazhyorin Cleantech!",
                "",
                "We are happy to have you with us. Your account has been successfully created, and you can now access your Aazhyorin account.",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "ACCOUNT DETAILS",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                String.format("Name          : %s", user.getName()),
                String.format("Email         : %s", user.getEmail()),
                String.format("Mobile Number : %s", user.getMobile()),
                String.format("Registration  : %s", registrationDate),
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                "You can now use your account to:",
                "",
                "✓ Book your gas cylinder",
                "✓ Schedule plastic waste pickups",
                "✓ Request a new gas connection",
                "✓ Submit and track complaints",
                "✓ View your bookings and requests",
                "✓ Manage your profile",
                "",
                "Your account is ready to use.",
                "",
                "Thank you for choosing Aazhyorin Cleantech and joining us in our mission of turning waste into sustainable energy.",
                "",
                "Regards,",
                "Aazhyorin Cleantech",
                "Turning Waste Into Sustainable Energy",
                "",
                "Email: info@aazhyorin.com",
                "Phone: +91 98765 43210"
        );

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(user.getEmail());
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            // swallow exceptions to avoid failing registration/login for mail issues
            // in production consider logging this properly
            System.err.println("Failed to send welcome email: " + e.getMessage());
        }
    }

    // ---------- Additional templates for bookings, pickups, connections, complaints ----------

    @Async
    public void sendCylinderBookingConfirmation(String to, com.aazhyorin.backend.entity.CylinderBookingEntity booking) {
        if (to == null || to.isBlank() || booking == null) return;
        log.info("Submitting cylinder booking confirmation email to {} for booking {}", to, booking.getBookingNumber());
        String subject = "Aazhyorin Cleantech – Cylinder Booking Confirmation";
        String body = String.join("\n",
                String.format("Dear %s,", booking.getCustomerName() != null ? booking.getCustomerName() : "Customer"),
                "",
                "Thank you for booking your cylinder with Aazhyorin Cleantech.",
                "",
                "Your cylinder booking has been successfully received.",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "CYLINDER BOOKING DETAILS",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                String.format("Booking ID       : %s", booking.getBookingNumber()),
                String.format("Customer Name    : %s", booking.getCustomerName()),
                String.format("Mobile Number    : %s", booking.getMobileNumber()),
                String.format("Cylinder Type    : %s", booking.getCylinderSize()),
                String.format("Quantity         : %s", booking.getQuantity()),
                String.format("Booking Date     : %s", booking.getBookingDate()),
                String.format("Delivery Date    : %s", booking.getDeliveryDate()),
                String.format("Payment Status   : %s", booking.getPaymentStatus()),
                String.format("Booking Status   : %s", booking.getStatus()),
                "",
                "Delivery Address:",
                booking.getDeliveryAddress() != null ? booking.getDeliveryAddress() : "",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                "We will keep you updated regarding the delivery status of your booking.",
                "",
                "If you have any questions, please contact our support team.",
                "",
                "Thank you for choosing Aazhyorin Cleantech.",
                "",
                "Regards,",
                "Aazhyorin Cleantech",
                "Turning Waste Into Sustainable Energy",
                "",
                "Email: info@aazhyorin.com",
                "Phone: +91 98765 43210"
        );

        sendMailSafely(to, subject, body);
    }

    @Async
    public void sendPickupConfirmation(String to, com.aazhyorin.backend.entity.PickupRequestEntity pickup) {
        if (to == null || to.isBlank() || pickup == null) return;
        log.info("Submitting pickup confirmation email to {} for pickup {}", to, pickup.getPickupNumber());
        String subject = "Aazhyorin Cleantech – Plastic Waste Pickup Request Received";
        String body = String.join("\n",
                String.format("Dear %s,", pickup.getCustomerName() != null ? pickup.getCustomerName() : "Customer"),
                "",
                "Thank you for scheduling a plastic waste pickup with Aazhyorin Cleantech.",
                "",
                "Your pickup request has been successfully submitted.",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "PICKUP BOOKING DETAILS",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                String.format("Pickup ID          : %s", pickup.getPickupNumber()),
                String.format("Customer Name      : %s", pickup.getCustomerName()),
                String.format("Mobile Number      : %s", pickup.getMobileNumber()),
                String.format("Email Address      : %s", pickup.getEmail()),
                "",
                "Pickup Address:",
                pickup.getAddress() != null ? pickup.getAddress() : "",
                "",
                String.format("City               : %s", pickup.getCity()),
                String.format("State              : %s", pickup.getState()),
                String.format("Pincode            : %s", pickup.getPincode()),
                "",
                String.format("Waste Type         : %s", pickup.getWasteCategory()),
                String.format("Approx. Quantity   : %s", pickup.getNumberOfBags() != null ? pickup.getNumberOfBags() : pickup.getEstimatedWeight()),
                String.format("Preferred Date     : %s", pickup.getScheduledDate()),
                "",
                "Status             : Pending Confirmation",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                "Our team will review your request and contact you regarding the pickup schedule.",
                "",
                "Please ensure that the plastic waste is clean, dry, and properly segregated.",
                "",
                "Thank you for supporting sustainable waste management.",
                "",
                "Regards,",
                "Aazhyorin Cleantech",
                "Turning Waste Into Sustainable Energy",
                "",
                "Email: info@aazhyorin.com",
                "Phone: +91 98765 43210"
        );

        sendMailSafely(to, subject, body);
    }

    @Async
    public void sendConnectionRequestReceived(String to, com.aazhyorin.backend.entity.ConnectionApplicationEntity app) {
        if (to == null || to.isBlank() || app == null) return;
        log.info("Submitting connection request email to {} for application {}", to, app.getApplicationNumber());
        String subject = "Aazhyorin Cleantech – New Gas Connection Request Received";
        String body = String.join("\n",
                String.format("Dear %s,", app.getApplicantName() != null ? app.getApplicantName() : "Customer"),
                "",
                "Thank you for choosing Aazhyorin Cleantech.",
                "",
                "We have successfully received your request for a new gas connection.",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "NEW GAS CONNECTION DETAILS",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                String.format("Application ID     : %s", app.getApplicationNumber()),
                String.format("Customer Name      : %s", app.getApplicantName()),
                String.format("Mobile Number      : %s", app.getPhone()),
                String.format("Email Address      : %s", app.getEmail()),
                "",
                "Address:",
                app.getAddress() != null ? app.getAddress() : "",
                "",
                String.format("City               : %s", app.getCity()),
                String.format("State              : %s", app.getState()),
                String.format("Pincode            : %s", app.getPincode()),
                "",
                String.format("Connection Type    : %s", app.getCustomerType()),
                String.format("Requested Date     : %s", app.getAppliedDate()),
                "",
                "Application Status : Under Review",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                "Our team will verify your application and contact you with the next steps.",
                "",
                "Please keep your required documents ready for verification if requested.",
                "",
                "Thank you for choosing Aazhyorin Cleantech.",
                "",
                "Regards,",
                "Aazhyorin Cleantech",
                "Turning Waste Into Sustainable Energy",
                "",
                "Email: info@aazhyorin.com",
                "Phone: +91 98765 43210"
        );

        sendMailSafely(to, subject, body);
    }

    @Async
    public void sendCylinderVerificationApproved(String to, com.aazhyorin.backend.entity.CylinderBookingEntity booking) {
        if (to == null || to.isBlank() || booking == null) return;
        log.info("Submitting cylinder photo & booking verification approval email to {} for booking {}", to, booking.getBookingNumber());
        String subject = "Aazhyorin Cleantech – Refill Booking & Photo Verification Approved 🟢";
        String body = String.join("\n",
                String.format("Dear %s,", booking.getCustomerName() != null ? booking.getCustomerName() : "Customer"),
                "",
                "Great news! Your cylinder refill booking and photo verification check have been APPROVED by our operations team.",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "VERIFICATION & BOOKING DETAILS",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                String.format("Booking ID       : %s", booking.getBookingNumber()),
                String.format("Customer Name    : %s", booking.getCustomerName()),
                String.format("Mobile Number    : %s", booking.getMobileNumber()),
                String.format("Cylinder Size    : %s", booking.getCylinderSize()),
                String.format("Quantity         : %s", booking.getQuantity()),
                String.format("Verification     : Photo & Subscription Eligibility Verified ✅"),
                String.format("Security OTP     : %s", booking.getOtp() != null ? booking.getOtp() : "----"),
                String.format("Refill Stage     : %s", booking.getRefillStage() != null ? booking.getRefillStage() : "Approved"),
                "",
                "Delivery Address:",
                booking.getDeliveryAddress() != null ? booking.getDeliveryAddress() : "",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                "Our delivery crew is preparing your refilled cylinder for dispatch.",
                "Please keep your empty cylinder ready and share your Security OTP (" + (booking.getOtp() != null ? booking.getOtp() : "") + ") with our delivery executive upon arrival.",
                "",
                "Thank you for choosing Aazhyorin Cleantech.",
                "",
                "Regards,",
                "Aazhyorin Cleantech",
                "Turning Waste Into Sustainable Energy",
                "",
                "Email: info@aazhyorin.com",
                "Phone: +91 98765 43210"
        );

        sendMailSafely(to, subject, body);
    }

    @Async
    public void sendPickupDeliveryCompleted(String to, com.aazhyorin.backend.entity.PickupRequestEntity pickup) {
        if (to == null || to.isBlank() || pickup == null) return;
        log.info("Submitting plastic collection delivery completed email to {} for pickup {}", to, pickup.getPickupNumber());
        String subject = "Aazhyorin Cleantech – Plastic Waste Collection Completed ♻️";
        String body = String.join("\n",
                String.format("Dear %s,", pickup.getCustomerName() != null ? pickup.getCustomerName() : "Customer"),
                "",
                "Your plastic waste collection request has been successfully completed and processed by our logistics team.",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "COLLECTION & DELIVERY DETAILS",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                String.format("Pickup ID          : %s", pickup.getPickupNumber()),
                String.format("Customer Name      : %s", pickup.getCustomerName()),
                String.format("Mobile Number      : %s", pickup.getMobileNumber()),
                String.format("Waste Category     : %s", pickup.getWasteCategory() != null ? pickup.getWasteCategory() : "Plastic Waste"),
                String.format("Actual Weight      : %s kg", pickup.getActualWeight() != null ? pickup.getActualWeight() : 0.0),
                String.format("Rate Per Kg        : ₹%s", pickup.getPricePerKg() != null ? pickup.getPricePerKg() : "15.00"),
                String.format("Total Value        : ₹%s", pickup.getTotalCost() != null ? pickup.getTotalCost() : "0.00"),
                String.format("Reward Points      : %s Green Points 🌟", pickup.getRewardPointsEarned() != null ? pickup.getRewardPointsEarned() : 0),
                String.format("Status             : Collection Completed ✅"),
                "",
                "Pickup Address:",
                pickup.getAddress() != null ? pickup.getAddress() : "",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                "Thank you for helping us turn plastic waste into sustainable energy!",
                "",
                "Regards,",
                "Aazhyorin Cleantech",
                "Turning Waste Into Sustainable Energy",
                "",
                "Email: info@aazhyorin.com",
                "Phone: +91 98765 43210"
        );

        sendMailSafely(to, subject, body);
    }

    @Async
    public void sendConnectionStatusUpdated(String to, com.aazhyorin.backend.entity.ConnectionApplicationEntity app) {
        if (to == null || to.isBlank() || app == null) return;
        log.info("Submitting connection status update email to {} for app {}", to, app.getApplicationNumber());
        String subject = String.format("Aazhyorin Cleantech – Gas Connection Application Status: %s 🟢", app.getStatus());
        String body = String.join("\n",
                String.format("Dear %s,", app.getApplicantName() != null ? app.getApplicantName() : "Customer"),
                "",
                String.format("The status of your new gas connection application (%s) has been updated to: %s.", app.getApplicationNumber(), app.getStatus()),
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "APPLICATION STATUS DETAILS",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                String.format("Application ID     : %s", app.getApplicationNumber()),
                String.format("Customer Name      : %s", app.getApplicantName()),
                String.format("Mobile Number      : %s", app.getPhone()),
                String.format("Connection Type    : %s", app.getCustomerType()),
                String.format("Application Status : %s", app.getStatus()),
                app.getInstallationDate() != null ? String.format("Installation Date  : %s (%s)", app.getInstallationDate(), app.getInstallationTime() != null ? app.getInstallationTime() : "") : "",
                app.getAssignedTechnician() != null ? String.format("Assigned Technician: %s", app.getAssignedTechnician()) : "",
                app.getRejectionReason() != null ? String.format("Remarks / Reason   : %s", app.getRejectionReason()) : "",
                "",
                "Installation Address:",
                app.getAddress() != null ? app.getAddress() : "",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                "Thank you for choosing Aazhyorin Cleantech.",
                "",
                "Regards,",
                "Aazhyorin Cleantech",
                "Turning Waste Into Sustainable Energy",
                "",
                "Email: info@aazhyorin.com",
                "Phone: +91 98765 43210"
        );

        sendMailSafely(to, subject, body);
    }

    @Async
    public void sendComplaintReceived(String to, com.aazhyorin.backend.entity.SupportTicketEntity ticket) {
        if (to == null || to.isBlank() || ticket == null) return;
        log.info("Submitting complaint receipt email to {} for ticket {}", to, ticket.getTicketNumber());
        String subject = "Aazhyorin Cleantech – Complaint Successfully Submitted";
        String body = String.join("\n",
                String.format("Dear %s,", ticket.getCustomerName() != null ? ticket.getCustomerName() : "Customer"),
                "",
                "We have successfully received your complaint.",
                "",
                "Our support team will review your complaint and take the necessary action.",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "COMPLAINT DETAILS",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                String.format("Complaint ID       : %s", ticket.getTicketNumber()),
                String.format("Customer Name      : %s", ticket.getCustomerName()),
                String.format("Mobile Number      : %s", ticket.getPhone()),
                String.format("Email Address      : %s", ticket.getEmail()),
                "",
                String.format("Complaint Category : %s", ticket.getCategory()),
                String.format("Subject            : %s", ticket.getSubject()),
                "",
                "Description:",
                ticket.getDescription() != null ? ticket.getDescription() : "",
                "",
                String.format("Submitted Date     : %s", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))),
                "Status             : Open",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                "",
                "Please use your Complaint ID for future communication regarding this issue.",
                "",
                "Our team will contact you if additional information is required.",
                "",
                "We apologize for any inconvenience and appreciate your patience.",
                "",
                "Regards,",
                "Aazhyorin Cleantech",
                "Customer Support Team",
                "",
                "Email: info@aazhyorin.com",
                "Phone: +91 98765 43210"
        );

        sendMailSafely(to, subject, body);
    }

    private void sendMailSafely(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email sent successfully to {} with subject {}", to, subject);
        } catch (Exception e) {
            log.error("Failed to send email to {} with subject {}", to, subject, e);
        }
    }
}
