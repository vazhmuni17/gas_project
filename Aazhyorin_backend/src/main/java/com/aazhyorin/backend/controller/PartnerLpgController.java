package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.CylinderBookingEntity;
import com.aazhyorin.backend.enums.BookingStatus;
import com.aazhyorin.backend.entity.DriverEntity;
import com.aazhyorin.backend.entity.PartnerApplicationEntity;
import com.aazhyorin.backend.entity.UserEntity;
import com.aazhyorin.backend.repository.CylinderBookingRepository;
import com.aazhyorin.backend.repository.DriverRepository;
import com.aazhyorin.backend.repository.PartnerApplicationRepository;
import com.aazhyorin.backend.repository.UserRepository;
import com.aazhyorin.backend.service.CylinderBookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/v1/partner/lpg")
@CrossOrigin(origins = "*")
public class PartnerLpgController {

    private final CylinderBookingRepository bookingRepository;
    private final CylinderBookingService bookingService;
    private final PartnerApplicationRepository partnerApplicationRepository;
    private final DriverRepository driverRepository;
    private final UserRepository userRepository;

    public PartnerLpgController(
            CylinderBookingRepository bookingRepository,
            CylinderBookingService bookingService,
            PartnerApplicationRepository partnerApplicationRepository,
            DriverRepository driverRepository,
            UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.bookingService = bookingService;
        this.partnerApplicationRepository = partnerApplicationRepository;
        this.driverRepository = driverRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfile(
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String mobile,
            @RequestParam(required = false) String mobileNumber,
            @RequestParam(required = false) String driverId,
            @RequestParam(required = false) String email) {

        String cleanPhone = "";
        if (mobileNumber != null && !mobileNumber.isBlank()) cleanPhone = mobileNumber.replaceAll("\\D", "").trim();
        else if (phone != null && !phone.isBlank()) cleanPhone = phone.replaceAll("\\D", "").trim();
        else if (mobile != null && !mobile.isBlank()) cleanPhone = mobile.replaceAll("\\D", "").trim();

        DriverEntity driver = null;
        if (!cleanPhone.isEmpty()) {
            driver = driverRepository.findByPhone(cleanPhone).orElse(null);
        }
        if (driver == null && driverId != null && !driverId.isBlank()) {
            driver = driverRepository.findById(driverId).orElse(null);
        }

        PartnerApplicationEntity app = null;
        if (!cleanPhone.isEmpty()) {
            app = partnerApplicationRepository.findFirstByMobileNumberOrderByCreatedAtDesc(cleanPhone).orElse(null);
        }

        UserEntity user = null;
        if (!cleanPhone.isEmpty()) {
            user = userRepository.findByMobile(cleanPhone).orElse(null);
        }
        if (user == null && email != null && !email.isBlank()) {
            user = userRepository.findByEmail(email.trim()).orElse(null);
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        String name = "";
        if (driver != null && driver.getName() != null && !driver.getName().isBlank()) name = driver.getName();
        else if (app != null && app.getFullName() != null && !app.getFullName().isBlank()) name = app.getFullName();
        else if (user != null && user.getName() != null && !user.getName().isBlank()) name = user.getName();

        String vehicleNumber = "";
        if (driver != null && driver.getActiveVehicleId() != null && !driver.getActiveVehicleId().isBlank()) {
            vehicleNumber = driver.getActiveVehicleId();
        } else if (app != null && app.getVehicleNumber() != null && !app.getVehicleNumber().isBlank()) {
            vehicleNumber = app.getVehicleNumber();
        }

        String licenseNumber = "";
        if (driver != null && driver.getLicenseNumber() != null && !driver.getLicenseNumber().isBlank()) {
            licenseNumber = driver.getLicenseNumber();
        } else if (app != null && app.getLicenseNumber() != null && !app.getLicenseNumber().isBlank()) {
            licenseNumber = app.getLicenseNumber();
        }

        String city = "";
        if (app != null && app.getCity() != null && !app.getCity().isBlank()) city = app.getCity();
        else if (user != null && user.getCity() != null && !user.getCity().isBlank()) city = user.getCity();

        String address = "";
        if (app != null && app.getAddress() != null && !app.getAddress().isBlank()) address = app.getAddress();
        else if (user != null && user.getAddressLine1() != null && !user.getAddressLine1().isBlank()) address = user.getAddressLine1();

        String avatar = "";
        if (user != null && user.getAvatar() != null && !user.getAvatar().isBlank()) avatar = user.getAvatar();
        else if (app != null && app.getPhotoUrl() != null && !app.getPhotoUrl().isBlank()) avatar = app.getPhotoUrl();

        String status = "ACTIVE";
        if (driver != null && driver.getStatus() != null) status = driver.getStatus().name();
        else if (app != null && app.getStatus() != null) status = app.getStatus();

        resp.put("id", driver != null ? driver.getId() : (app != null ? app.getId() : (user != null ? user.getId() : "")));
        resp.put("driverId", driver != null ? driver.getId() : "");
        resp.put("name", name);
        resp.put("fullName", name);
        resp.put("mobileNumber", !cleanPhone.isEmpty() ? cleanPhone : (user != null ? user.getMobile() : ""));
        resp.put("phone", !cleanPhone.isEmpty() ? cleanPhone : (user != null ? user.getMobile() : ""));
        resp.put("email", user != null ? user.getEmail() : (app != null ? app.getEmail() : (driver != null ? driver.getEmail() : "")));
        resp.put("role", user != null && user.getRole() != null ? user.getRole().name() : "DRIVER");
        resp.put("city", city);
        resp.put("address", address);
        resp.put("vehicleNumber", vehicleNumber);
        resp.put("activeVehicleId", vehicleNumber);
        resp.put("licenseNumber", licenseNumber);
        resp.put("avatar", avatar);
        resp.put("avatarUrl", avatar);
        resp.put("photoUrl", avatar);
        resp.put("rating", driver != null && driver.getRating() != null ? driver.getRating() : 5.0);
        resp.put("status", status);
        resp.put("applicationNumber", app != null && app.getApplicationNumber() != null ? app.getApplicationNumber() : "");

        return ResponseEntity.ok(ApiResponse.success("Partner profile fetched successfully", resp));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<CylinderBookingEntity>>> getPartnerOrders(
            @RequestParam(required = false) String driverId,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String city) {

        List<CylinderBookingEntity> all = bookingRepository.findAll();
        List<CylinderBookingEntity> list = all;

        if ((driverId != null && !driverId.isBlank()) || (phone != null && !phone.isBlank())) {
            final String dId = driverId != null ? driverId.trim() : "";
            final String dPhone = phone != null ? phone.replaceAll("\\D", "").trim() : "";

            DriverEntity driver = null;
            if (!dPhone.isEmpty()) {
                driver = driverRepository.findByPhone(dPhone).orElse(null);
            }
            if (driver == null && !dId.isEmpty()) {
                driver = driverRepository.findById(dId).orElse(null);
            }
            final String driverName = driver != null ? driver.getName() : "";
            final String actualDriverId = driver != null ? driver.getId() : dId;

            PartnerApplicationEntity app = null;
            if (!dPhone.isEmpty()) {
                app = partnerApplicationRepository.findFirstByMobileNumberOrderByCreatedAtDesc(dPhone).orElse(null);
            }
            final String driverCity = (app != null && app.getCity() != null) ? app.getCity().trim() : (city != null ? city.trim() : "");

            list = all.stream().filter(b -> {
                String assigned = b.getAssignedDriverId();
                if (assigned != null && !assigned.isBlank()) {
                    if (assigned.equalsIgnoreCase(actualDriverId) ||
                        (!dId.isEmpty() && assigned.equalsIgnoreCase(dId)) ||
                        (!driverName.isEmpty() && assigned.equalsIgnoreCase(driverName)) ||
                        (!dPhone.isEmpty() && assigned.equalsIgnoreCase(dPhone))) {
                        return true;
                    }
                }
                if ((assigned == null || assigned.isBlank()) && !driverCity.isEmpty()) {
                    if (b.getDeliveryCity() != null && b.getDeliveryCity().equalsIgnoreCase(driverCity)) {
                        return true;
                    }
                }
                return false;
            }).toList();
        }

        return ResponseEntity.ok(ApiResponse.success("Partner LPG orders fetched successfully", list));
    }

    @GetMapping("/orders/today")
    public ResponseEntity<ApiResponse<List<CylinderBookingEntity>>> getTodayOrders(
            @RequestParam(required = false) String driverId,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String city) {
        return getPartnerOrders(driverId, phone, city);
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> getOrderById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Order details fetched successfully", bookingService.getBookingById(id)));
    }

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getNotifications(
            @RequestParam(required = false) String driverId,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String city) {

        List<CylinderBookingEntity> orders = getPartnerOrders(driverId, phone, city).getBody() != null &&
                getPartnerOrders(driverId, phone, city).getBody().getData() != null
                ? getPartnerOrders(driverId, phone, city).getBody().getData()
                : Collections.emptyList();

        List<Map<String, Object>> notifs = new ArrayList<>();
        int count = 1;
        for (CylinderBookingEntity o : orders) {
            Map<String, Object> n = new LinkedHashMap<>();
            n.put("id", "notif-" + count++);
            n.put("title", "LPG Order #" + (o.getBookingNumber() != null ? o.getBookingNumber() : o.getId()));
            n.put("message", "Delivery stage: " + (o.getRefillStage() != null ? o.getRefillStage() : o.getStatus()) +
                    " • " + (o.getCustomerName() != null ? o.getCustomerName() : "Customer") +
                    " (" + (o.getDeliveryAddress() != null ? o.getDeliveryAddress() : "") + ")");
            n.put("type", "ORDER");
            n.put("read", o.getStatus() == BookingStatus.DELIVERED);
            n.put("orderId", o.getBookingNumber() != null ? o.getBookingNumber() : o.getId());
            n.put("createdAt", o.getCreatedAt() != null ? o.getCreatedAt().toString() : LocalDateTime.now().toString());
            notifs.add(n);
        }
        return ResponseEntity.ok(ApiResponse.success("Notifications fetched successfully", notifs));
    }

    @PutMapping("/orders/{id}/accept")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> acceptOrder(@PathVariable String id) {
        CylinderBookingEntity booking = bookingService.getBookingById(id);
        booking.setStatus(BookingStatus.ACCEPTED);
        booking.setRefillStage("Accepted");
        CylinderBookingEntity updated = bookingRepository.save(booking);
        return ResponseEntity.ok(ApiResponse.success("Order accepted by partner", updated));
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> updateOrderStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {

        String statusStr = payload.get("status");
        CylinderBookingEntity booking = bookingService.getBookingById(id);
        if (statusStr != null) {
            try {
                booking.setStatus(BookingStatus.valueOf(statusStr.toUpperCase()));
            } catch (Exception ignored) {}
            booking.setRefillStage(statusStr);
        }
        CylinderBookingEntity updated = bookingRepository.save(booking);
        return ResponseEntity.ok(ApiResponse.success("Order status updated", updated));
    }

    @PostMapping("/orders/{id}/verify-cylinder")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> verifyCylinder(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {

        CylinderBookingEntity booking = bookingService.getBookingById(id);
        booking.setRefillStage("Cylinder Verified");
        CylinderBookingEntity updated = bookingRepository.save(booking);
        return ResponseEntity.ok(ApiResponse.success("Cylinder QR verified successfully", updated));
    }

    @PostMapping("/orders/{id}/complete")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> completeDelivery(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> payload) {

        CylinderBookingEntity booking = bookingService.getBookingById(id);
        booking.setStatus(BookingStatus.DELIVERED);
        booking.setRefillStage("Delivered");
        booking.setOtpVerified(true);
        CylinderBookingEntity updated = bookingRepository.save(booking);
        return ResponseEntity.ok(ApiResponse.success("Order delivery completed", updated));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateProfile(
            @RequestBody Map<String, Object> payload) {
        String phone = "";
        if (payload.get("mobileNumber") != null) {
            phone = payload.get("mobileNumber").toString().replaceAll("\\D", "").trim();
        } else if (payload.get("phone") != null) {
            phone = payload.get("phone").toString().replaceAll("\\D", "").trim();
        } else if (payload.get("mobile") != null) {
            phone = payload.get("mobile").toString().replaceAll("\\D", "").trim();
        }

        String vehicleNumber = payload.get("vehicleNumber") != null ? payload.get("vehicleNumber").toString().trim() : null;
        String licenseNumber = payload.get("licenseNumber") != null ? payload.get("licenseNumber").toString().trim() : null;
        String photoUrl = payload.get("photoUrl") != null ? payload.get("photoUrl").toString().trim() : null;
        Boolean removePhoto = Boolean.TRUE.equals(payload.get("removePhoto")) || (payload.containsKey("photoUrl") && (photoUrl == null || photoUrl.isEmpty()));
        String name = payload.get("name") != null ? payload.get("name").toString().trim() : null;
        String city = payload.get("city") != null ? payload.get("city").toString().trim() : null;
        String address = payload.get("address") != null ? payload.get("address").toString().trim() : null;

        PartnerApplicationEntity app = null;
        if (!phone.isEmpty()) {
            Optional<PartnerApplicationEntity> appOpt = partnerApplicationRepository.findFirstByMobileNumberOrderByCreatedAtDesc(phone);
            if (appOpt.isPresent()) {
                app = appOpt.get();
                if (vehicleNumber != null) app.setVehicleNumber(vehicleNumber);
                if (licenseNumber != null) app.setLicenseNumber(licenseNumber);
                if (removePhoto) app.setPhotoUrl(null);
                else if (photoUrl != null) app.setPhotoUrl(photoUrl);
                if (name != null && !name.isBlank()) app.setFullName(name);
                if (city != null && !city.isBlank()) app.setCity(city);
                if (address != null && !address.isBlank()) {
                    app.setAddress(address);
                    app.setBusinessDetails(address);
                }
                partnerApplicationRepository.save(app);
            }
        }

        DriverEntity driver = null;
        if (!phone.isEmpty()) {
            driver = driverRepository.findByPhone(phone).orElse(null);
        }
        String driverId = payload.get("driverId") != null ? payload.get("driverId").toString().trim() : null;
        if (driver == null && driverId != null && !driverId.isEmpty()) {
            driver = driverRepository.findById(driverId).orElse(null);
        }
        if (driver != null) {
            if (vehicleNumber != null) driver.setActiveVehicleId(vehicleNumber);
            if (licenseNumber != null) driver.setLicenseNumber(licenseNumber);
            if (name != null && !name.isBlank()) driver.setName(name);
            driverRepository.save(driver);
        }

        if (!phone.isEmpty()) {
            userRepository.findByMobile(phone).ifPresent(user -> {
                if (name != null && !name.isBlank()) user.setName(name);
                if (city != null && !city.isBlank()) user.setCity(city);
                if (address != null && !address.isBlank()) user.setAddressLine1(address);
                if (removePhoto) user.setAvatar(null);
                else if (photoUrl != null) user.setAvatar(photoUrl);
                userRepository.save(user);
            });
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("success", true);
        resp.put("name", name != null ? name : (app != null ? app.getFullName() : (driver != null ? driver.getName() : "")));
        resp.put("mobileNumber", phone);
        resp.put("vehicleNumber", vehicleNumber != null ? vehicleNumber : (driver != null ? driver.getActiveVehicleId() : (app != null ? app.getVehicleNumber() : "")));
        resp.put("licenseNumber", licenseNumber != null ? licenseNumber : (driver != null ? driver.getLicenseNumber() : (app != null ? app.getLicenseNumber() : "")));
        resp.put("photoUrl", removePhoto ? "" : (photoUrl != null ? photoUrl : (app != null ? app.getPhotoUrl() : "")));
        resp.put("city", city != null ? city : (app != null ? app.getCity() : ""));
        resp.put("address", address != null ? address : (app != null ? app.getAddress() : ""));

        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", resp));
    }
}
