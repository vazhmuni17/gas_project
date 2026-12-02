package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.CylinderBookingEntity;
import com.aazhyorin.backend.entity.CylinderInventoryEntity;
import com.aazhyorin.backend.entity.DriverEntity;
import com.aazhyorin.backend.enums.BookingStatus;
import com.aazhyorin.backend.enums.DriverStatus;
import com.aazhyorin.backend.repository.CylinderBookingRepository;
import com.aazhyorin.backend.repository.CylinderInventoryRepository;
import com.aazhyorin.backend.repository.DriverRepository;
import com.aazhyorin.backend.service.CylinderBookingService;
import com.aazhyorin.backend.service.PartnerLoginProvisioningService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

import com.aazhyorin.backend.entity.PartnerApplicationEntity;
import com.aazhyorin.backend.repository.PartnerApplicationRepository;

@RestController
@RequestMapping("/api/v1/admin/lpg")
@CrossOrigin(origins = "*")
public class AdminLpgController {

    private final CylinderBookingRepository bookingRepository;
    private final CylinderInventoryRepository inventoryRepository;
    private final DriverRepository driverRepository;
    private final PartnerApplicationRepository partnerApplicationRepository;
    private final CylinderBookingService bookingService;
    private final PartnerLoginProvisioningService partnerLoginProvisioningService;

    public AdminLpgController(
            CylinderBookingRepository bookingRepository,
            CylinderInventoryRepository inventoryRepository,
            DriverRepository driverRepository,
            PartnerApplicationRepository partnerApplicationRepository,
            CylinderBookingService bookingService,
            PartnerLoginProvisioningService partnerLoginProvisioningService) {
        this.bookingRepository = bookingRepository;
        this.inventoryRepository = inventoryRepository;
        this.driverRepository = driverRepository;
        this.partnerApplicationRepository = partnerApplicationRepository;
        this.bookingService = bookingService;
        this.partnerLoginProvisioningService = partnerLoginProvisioningService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        List<CylinderBookingEntity> allBookings = bookingRepository.findAll();
        long totalBookings = allBookings.size();
        long pendingBookings = allBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.RECEIVED || "PENDING".equalsIgnoreCase(b.getStatus().name()) || "RECEIVED".equalsIgnoreCase(b.getStatus().name()))
                .count();

        String todayStr = LocalDate.now().toString();
        long todaysDeliveries = allBookings.stream()
                .filter(b -> todayStr.equals(b.getDeliveryDate()) || todayStr.equals(b.getBookingDate()))
                .count();

        long completedDeliveries = allBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.DELIVERED || "DELIVERED".equalsIgnoreCase(b.getStatus().name()) || "COMPLETED".equalsIgnoreCase(b.getStatus().name()))
                .count();

        List<CylinderInventoryEntity> inventory = inventoryRepository.findAll();
        long availableCylinders = inventory.stream()
                .filter(c -> "AVAILABLE".equalsIgnoreCase(c.getStatus()))
                .count();

        List<DriverEntity> drivers = driverRepository.findAll();
        long activePartners = drivers.stream()
                .filter(d -> d.getStatus() != null && ("APPROVED".equalsIgnoreCase(d.getStatus().name()) || "ACTIVE".equalsIgnoreCase(d.getStatus().name()) || "ONLINE".equalsIgnoreCase(d.getStatus().name())))
                .count();

        // Source counts
        long appCount = allBookings.stream().filter(b -> "MOBILE_APP".equalsIgnoreCase(b.getSource()) || "App".equalsIgnoreCase(b.getBookingChannel())).count();
        long webCount = allBookings.stream().filter(b -> "WEBSITE".equalsIgnoreCase(b.getSource()) || "Web".equalsIgnoreCase(b.getBookingChannel())).count();
        long adminCount = allBookings.stream().filter(b -> "ADMIN".equalsIgnoreCase(b.getSource()) || "Admin".equalsIgnoreCase(b.getBookingChannel())).count();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("totalBookings", totalBookings);
        data.put("pendingBookings", pendingBookings);
        data.put("todaysDeliveries", todaysDeliveries);
        data.put("completedDeliveries", completedDeliveries);
        data.put("availableCylinders", availableCylinders);
        data.put("activePartners", activePartners);

        Map<String, Object> sources = new LinkedHashMap<>();
        sources.put("MOBILE_APP", appCount);
        sources.put("WEBSITE", webCount);
        sources.put("ADMIN", adminCount);
        data.put("bookingSource", sources);

        return ResponseEntity.ok(ApiResponse.success("LPG Dashboard analytics fetched successfully", data));
    }

    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<List<CylinderBookingEntity>>> getBookings(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String cylinderType,
            @RequestParam(required = false) String partnerId,
            @RequestParam(required = false) String search) {

        List<CylinderBookingEntity> list = bookingRepository.findAll();

        if (search != null && !search.isBlank()) {
            String q = search.toLowerCase();
            list = list.stream().filter(b ->
                    (b.getBookingNumber() != null && b.getBookingNumber().toLowerCase().contains(q)) ||
                    (b.getCustomerName() != null && b.getCustomerName().toLowerCase().contains(q)) ||
                    (b.getMobileNumber() != null && b.getMobileNumber().contains(q))
            ).collect(Collectors.toList());
        }

        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            list = list.stream().filter(b ->
                    status.equalsIgnoreCase(b.getStatus().name()) ||
                    status.equalsIgnoreCase(b.getRefillStage())
            ).collect(Collectors.toList());
        }

        if (area != null && !area.isBlank() && !"ALL".equalsIgnoreCase(area)) {
            list = list.stream().filter(b ->
                    (b.getDeliveryCity() != null && b.getDeliveryCity().equalsIgnoreCase(area)) ||
                    (b.getDeliveryAddress() != null && b.getDeliveryAddress().toLowerCase().contains(area.toLowerCase()))
            ).collect(Collectors.toList());
        }

        return ResponseEntity.ok(ApiResponse.success("LPG Bookings fetched successfully", list));
    }

    @GetMapping("/bookings/{id}")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> getBookingById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Booking fetched successfully", bookingService.getBookingById(id)));
    }

    @PutMapping("/bookings/{id}/assign")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> assignPartner(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {

        String driverId = payload.get("driverId");
        String driverName = payload.get("driverName");
        String vehicleId = payload.get("vehicleId");

        CylinderBookingEntity booking = bookingService.getBookingById(id);
        booking.setAssignedDriverId(driverId != null ? driverId : driverName);
        if (vehicleId != null) booking.setAssignedVehicleId(vehicleId);
        booking.setStatus(BookingStatus.ASSIGNED);
        booking.setRefillStage("Assigned");
        CylinderBookingEntity updated = bookingRepository.save(booking);

        return ResponseEntity.ok(ApiResponse.success("Delivery partner assigned successfully", updated));
    }

    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {

        String statusStr = payload.get("status");
        String stageStr = payload.get("stage");

        CylinderBookingEntity booking = bookingService.getBookingById(id);
        if (statusStr != null) {
            try {
                booking.setStatus(BookingStatus.valueOf(statusStr.toUpperCase()));
            } catch (Exception ignored) {}
        }
        if (stageStr != null) {
            booking.setRefillStage(stageStr);
        } else if (statusStr != null) {
            booking.setRefillStage(statusStr);
        }

        CylinderBookingEntity updated = bookingRepository.save(booking);
        return ResponseEntity.ok(ApiResponse.success("Booking status updated successfully", updated));
    }

    @PutMapping("/bookings/{id}/cancel")
    public ResponseEntity<ApiResponse<CylinderBookingEntity>> cancelBooking(@PathVariable String id) {
        CylinderBookingEntity booking = bookingService.getBookingById(id);
        booking.setStatus(BookingStatus.CANCELLED);
        booking.setRefillStage("Cancelled");
        CylinderBookingEntity updated = bookingRepository.save(booking);
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled successfully", updated));
    }

    @GetMapping("/bookings/{id}/invoice")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBookingInvoice(@PathVariable String id) {
        CylinderBookingEntity booking = bookingService.getBookingById(id);
        Map<String, Object> invoice = new LinkedHashMap<>();

        String invNum = "INV-LPG-2026-" + Math.abs(booking.getId().hashCode() % 89999 + 10000);
        invoice.put("invoiceNumber", invNum);
        invoice.put("invoiceDate", booking.getBookingDate() != null ? booking.getBookingDate().toString() : LocalDate.now().toString());
        invoice.put("bookingNumber", booking.getBookingNumber());
        invoice.put("customerName", booking.getCustomerName() != null ? booking.getCustomerName() : "Valued Customer");
        invoice.put("customerMobile", booking.getMobileNumber() != null ? booking.getMobileNumber() : "");
        invoice.put("deliveryAddress", booking.getDeliveryAddress() != null ? booking.getDeliveryAddress() : "Chennai, Tamil Nadu");
        invoice.put("customerType", booking.getCustomerType() != null ? booking.getCustomerType().name() : "DOMESTIC");

        invoice.put("cylinderSize", booking.getCylinderSize() != null ? booking.getCylinderSize() : "14.2 KG");
        invoice.put("quantity", booking.getQuantity() != null ? booking.getQuantity() : 1);

        BigDecimal total = booking.getAmount() != null ? booking.getAmount() : new BigDecimal("1050.00");
        BigDecimal taxable = total.multiply(new BigDecimal("0.84745")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal cgst = total.subtract(taxable).divide(new BigDecimal("2"), 2, RoundingMode.HALF_UP);
        BigDecimal sgst = total.subtract(taxable).subtract(cgst);

        invoice.put("taxableAmount", taxable);
        invoice.put("cgstAmount", cgst);
        invoice.put("sgstAmount", sgst);
        invoice.put("totalAmount", total);
        invoice.put("hsnCode", "27111900");
        invoice.put("paymentStatus", booking.getPaymentStatus() != null ? booking.getPaymentStatus() : "PAID");
        invoice.put("paymentMode", booking.getPaymentMode() != null ? booking.getPaymentMode() : "Cash on Delivery");

        return ResponseEntity.ok(ApiResponse.success("Invoice generated successfully", invoice));
    }

    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<List<PartnerApplicationEntity>>> getApplications() {
        List<PartnerApplicationEntity> list = partnerApplicationRepository.findAll();
        for (PartnerApplicationEntity app : list) {
            extractDocumentsIfMissing(app);
        }
        return ResponseEntity.ok(ApiResponse.success("Partner applications fetched successfully", list));
    }

    @PutMapping("/applications/{id}/approve")
    public ResponseEntity<ApiResponse<PartnerApplicationEntity>> approveApplication(@PathVariable String id) {
        return partnerApplicationRepository.findById(id)
                .map(app -> {
                    partnerLoginProvisioningService.provision(app);
                    app.setStatus("APPROVED");
                    PartnerApplicationEntity updated = partnerApplicationRepository.save(app);

                    String phone = app.getMobileNumber();
                    DriverEntity driver = driverRepository.findByPhone(phone)
                            .orElseGet(() -> DriverEntity.builder()
                                    .name(app.getFullName() != null ? app.getFullName() : "Partner Driver")
                                    .email(app.getEmail() != null ? app.getEmail() : phone + "@aazhyorin.com")
                                    .phone(phone)
                                    .licenseNumber(app.getLicenseNumber() != null ? app.getLicenseNumber().trim() : "")
                                    .rating(5.0)
                                    .completedPickups(0)
                                    .activeVehicleId(app.getVehicleNumber() != null ? app.getVehicleNumber().trim() : "")
                                    .attendanceStatus("Present")
                                    .build());

                    if (app.getFullName() != null && !app.getFullName().isBlank()) {
                        driver.setName(app.getFullName().trim());
                    }
                    if (app.getLicenseNumber() != null && !app.getLicenseNumber().isBlank()) {
                        driver.setLicenseNumber(app.getLicenseNumber().trim());
                    }
                    if (app.getVehicleNumber() != null && !app.getVehicleNumber().isBlank()) {
                        driver.setActiveVehicleId(app.getVehicleNumber().trim());
                    }

                    driver.setStatus(DriverStatus.ONLINE);
                    driverRepository.save(driver);

                    return ResponseEntity.ok(ApiResponse.success("Partner application approved and driver account created/activated", updated));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/applications/{id}/reject")
    public ResponseEntity<ApiResponse<PartnerApplicationEntity>> rejectApplication(@PathVariable String id) {
        return partnerApplicationRepository.findById(id)
                .map(app -> {
                    app.setStatus("REJECTED");
                    PartnerApplicationEntity updated = partnerApplicationRepository.save(app);
                    return ResponseEntity.ok(ApiResponse.success("Partner application rejected", updated));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/partners/available")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAvailablePartners() {
        List<DriverEntity> drivers = driverRepository.findAll();
        List<Map<String, Object>> result = new ArrayList<>();

        for (DriverEntity d : drivers) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", d.getId());
            map.put("name", d.getName());
            
            String pType = d.getPartnershipType() != null && !d.getPartnershipType().isBlank()
                    ? d.getPartnershipType()
                    : "CYLINDER_DELIVERY_PARTNER";
            boolean isCdp = pType.toLowerCase().contains("cylinder") || pType.toLowerCase().contains("lpg") || pType.toLowerCase().contains("delivery");
            boolean isDis = pType.toLowerCase().contains("distributor");
            
            String prefix = isDis ? "AAZ-DIS-" : (isCdp ? "AAZ-CDP-" : "AAZ-WPP-");
            String code = d.getDriverCode() != null && !d.getDriverCode().isBlank()
                    ? d.getDriverCode()
                    : prefix + d.getId().substring(0, Math.min(4, d.getId().length())).toUpperCase();
                    
            map.put("code", code);
            map.put("partnershipType", isDis ? "Distributor" : (isCdp ? "Cylinder Delivery Partner" : "Collection Partner"));
            map.put("rawPartnershipType", pType);
            map.put("mobile", d.getPhone() != null ? d.getPhone() : "");
            map.put("area", "Chennai");
            map.put("vehicle", d.getActiveVehicleId() != null && !d.getActiveVehicleId().equalsIgnoreCase("TN09AB1234") ? d.getActiveVehicleId() : "Electric Cargo Loader");
            map.put("deliveriesToday", d.getCompletedPickups() != null ? d.getCompletedPickups() : 0);
            map.put("status", d.getStatus() != null ? d.getStatus().name() : "Available");
            result.add(map);
        }

        // Also check approved partner applications and include any partners not yet in drivers list
        List<PartnerApplicationEntity> approvedApps = partnerApplicationRepository.findAll().stream()
                .filter(a -> "APPROVED".equalsIgnoreCase(a.getStatus()) || "ACCEPTED".equalsIgnoreCase(a.getStatus()))
                .toList();
        for (PartnerApplicationEntity a : approvedApps) {
            String cleanPhone = a.getMobileNumber() != null ? a.getMobileNumber().replaceAll("\\D", "") : "";
            boolean alreadyInList = result.stream().anyMatch(r -> {
                String rPhone = (String) r.get("mobile");
                return rPhone != null && rPhone.replaceAll("\\D", "").equals(cleanPhone);
            });
            if (!alreadyInList) {
                Map<String, Object> map = new LinkedHashMap<>();
                map.put("id", a.getId());
                map.put("name", a.getFullName() != null ? a.getFullName() : "Partner");
                String pType = a.getPartnershipType() != null && !a.getPartnershipType().isBlank()
                        ? a.getPartnershipType()
                        : "CYLINDER_DELIVERY_PARTNER";
                boolean isCdp = pType.toLowerCase().contains("cylinder") || pType.toLowerCase().contains("lpg") || pType.toLowerCase().contains("delivery");
                boolean isDis = pType.toLowerCase().contains("distributor");
                String prefix = isDis ? "AAZ-DIS-" : (isCdp ? "AAZ-CDP-" : "AAZ-WPP-");
                String code = prefix + (a.getApplicationNumber() != null ? a.getApplicationNumber().replace("PA-", "") : a.getId().substring(0, Math.min(4, a.getId().length())).toUpperCase());
                map.put("code", code);
                map.put("partnershipType", isDis ? "Distributor" : (isCdp ? "Cylinder Delivery Partner" : "Collection Partner"));
                map.put("rawPartnershipType", pType);
                map.put("mobile", a.getMobileNumber() != null ? a.getMobileNumber() : "");
                map.put("area", a.getCity() != null ? a.getCity() : "Chennai");
                map.put("vehicle", a.getVehicleNumber() != null ? a.getVehicleNumber() : "Electric Cargo Loader");
                map.put("deliveriesToday", 0);
                map.put("status", "Available");
                result.add(map);
            }
        }

        return ResponseEntity.ok(ApiResponse.success("Available partners fetched successfully", result));
    }

    @GetMapping("/inventory")
    public ResponseEntity<ApiResponse<List<CylinderInventoryEntity>>> getInventory() {
        List<CylinderInventoryEntity> list = inventoryRepository.findAll();
        if (list.isEmpty()) {
            // Seed initial 5 sample inventory items
            CylinderInventoryEntity c1 = CylinderInventoryEntity.builder().cylinderId("CYL-10021").serialNumber("QR-LPG-88219").cylinderType("EcoFuel 12 KG").capacity("12 KG").status("AVAILABLE").lastInspectionDate("2026-08-10").build();
            CylinderInventoryEntity c2 = CylinderInventoryEntity.builder().cylinderId("CYL-10022").serialNumber("QR-LPG-88220").cylinderType("EcoFuel 14.2 KG").capacity("14.2 KG").status("ASSIGNED").assignedPartnerName("Ravi Kumar").lastInspectionDate("2026-08-12").build();
            CylinderInventoryEntity c3 = CylinderInventoryEntity.builder().cylinderId("CYL-10023").serialNumber("QR-LPG-88221").cylinderType("EcoFuel 19 KG").capacity("19 KG").status("IN_TRANSIT").assignedPartnerName("Karthik S").lastInspectionDate("2026-08-15").build();
            CylinderInventoryEntity c4 = CylinderInventoryEntity.builder().cylinderId("CYL-10024").serialNumber("QR-LPG-88222").cylinderType("EcoFuel 5 KG").capacity("5 KG").status("DELIVERED").lastInspectionDate("2026-08-18").build();
            CylinderInventoryEntity c5 = CylinderInventoryEntity.builder().cylinderId("CYL-10025").serialNumber("QR-LPG-88223").cylinderType("EcoFuel 12 KG").capacity("12 KG").status("EMPTY").lastInspectionDate("2026-08-20").build();
            list = inventoryRepository.saveAll(List.of(c1, c2, c3, c4, c5));
        }
        return ResponseEntity.ok(ApiResponse.success("Cylinder inventory fetched successfully", list));
    }

    @PostMapping("/inventory")
    public ResponseEntity<ApiResponse<CylinderInventoryEntity>> addCylinder(@RequestBody CylinderInventoryEntity entity) {
        if (entity.getCylinderId() == null || entity.getCylinderId().isBlank()) {
            entity.setCylinderId("CYL-" + (inventoryRepository.count() + 10020));
        }
        if (entity.getStatus() == null || entity.getStatus().isBlank()) {
            entity.setStatus("AVAILABLE");
        }
        if (entity.getLastInspectionDate() == null || entity.getLastInspectionDate().isBlank()) {
            entity.setLastInspectionDate(LocalDate.now().toString());
        }
        CylinderInventoryEntity saved = inventoryRepository.save(entity);
        return ResponseEntity.ok(ApiResponse.success("Cylinder added to inventory successfully", saved));
    }

    @PutMapping("/inventory/{id}")
    public ResponseEntity<ApiResponse<CylinderInventoryEntity>> updateCylinder(
            @PathVariable String id,
            @RequestBody CylinderInventoryEntity payload) {

        CylinderInventoryEntity existing = inventoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cylinder not found with id: " + id));

        if (payload.getStatus() != null) existing.setStatus(payload.getStatus());
        if (payload.getCylinderType() != null) existing.setCylinderType(payload.getCylinderType());
        if (payload.getCapacity() != null) existing.setCapacity(payload.getCapacity());
        if (payload.getAssignedPartnerName() != null) existing.setAssignedPartnerName(payload.getAssignedPartnerName());

        CylinderInventoryEntity saved = inventoryRepository.save(existing);
        return ResponseEntity.ok(ApiResponse.success("Cylinder inventory updated successfully", saved));
    }

    private void extractDocumentsIfMissing(PartnerApplicationEntity application) {
        if (application == null || application.getBusinessDetails() == null || application.getBusinessDetails().isBlank()) {
            return;
        }
        try {
            com.fasterxml.jackson.databind.JsonNode node = new com.fasterxml.jackson.databind.ObjectMapper().readTree(application.getBusinessDetails());
            if ((application.getPhotoUrl() == null || application.getPhotoUrl().isBlank()) && node.hasNonNull("photoUrl")) {
                application.setPhotoUrl(node.get("photoUrl").asText());
            }
            if ((application.getAadhaarUrl() == null || application.getAadhaarUrl().isBlank()) && node.hasNonNull("aadhaarUrl")) {
                application.setAadhaarUrl(node.get("aadhaarUrl").asText());
            }
            if ((application.getLicenseUrl() == null || application.getLicenseUrl().isBlank()) && node.hasNonNull("licenseUrl")) {
                application.setLicenseUrl(node.get("licenseUrl").asText());
            }
            if ((application.getRcUrl() == null || application.getRcUrl().isBlank()) && node.hasNonNull("rcUrl")) {
                application.setRcUrl(node.get("rcUrl").asText());
            }
            if ((application.getAadhaarNumber() == null || application.getAadhaarNumber().isBlank()) && node.hasNonNull("aadhaarNumber")) {
                application.setAadhaarNumber(node.get("aadhaarNumber").asText());
            }
            if ((application.getLicenseNumber() == null || application.getLicenseNumber().isBlank()) && node.hasNonNull("licenseNumber")) {
                application.setLicenseNumber(node.get("licenseNumber").asText());
            }
            if ((application.getVehicleNumber() == null || application.getVehicleNumber().isBlank()) && node.hasNonNull("vehicleNumber")) {
                application.setVehicleNumber(node.get("vehicleNumber").asText());
            }
        } catch (Exception ignored) {}
    }
}
