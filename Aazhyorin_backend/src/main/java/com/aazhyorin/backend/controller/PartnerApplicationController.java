package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.DriverEntity;
import com.aazhyorin.backend.entity.PartnerApplicationEntity;
import com.aazhyorin.backend.entity.VehicleEntity;
import com.aazhyorin.backend.enums.DriverStatus;
import com.aazhyorin.backend.enums.VehicleStatus;
import com.aazhyorin.backend.repository.DriverRepository;
import com.aazhyorin.backend.repository.PartnerApplicationRepository;
import com.aazhyorin.backend.repository.VehicleRepository;
import com.aazhyorin.backend.service.PartnerLoginProvisioningService;
import org.springframework.security.crypto.password.PasswordEncoder;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/partner-applications")
@RequiredArgsConstructor
@Tag(name = "Partner Applications", description = "Endpoints for partner applications")
public class PartnerApplicationController {

    private final PartnerApplicationRepository partnerApplicationRepository;
    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;
    private final PartnerLoginProvisioningService partnerLoginProvisioningService;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    @Operation(summary = "Get all partner applications")
    public ResponseEntity<ApiResponse<List<PartnerApplicationEntity>>> getAll() {
        List<PartnerApplicationEntity> list = partnerApplicationRepository.findAll();
        for (PartnerApplicationEntity app : list) {
            extractDocumentsIfMissing(app);
        }
        return ResponseEntity.ok(ApiResponse.success("Partner applications retrieved successfully", list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get partner application by ID")
    public ResponseEntity<ApiResponse<PartnerApplicationEntity>> getById(@PathVariable(name = "id") String id) {
        return partnerApplicationRepository.findById(id)
                .map(app -> {
                    extractDocumentsIfMissing(app);
                    return ResponseEntity.ok(ApiResponse.success("Partner application retrieved", app));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/by-mobile/{mobileNumber}")
    @Operation(summary = "Get partner application by mobile number or email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getByMobile(@PathVariable(name = "mobileNumber") String mobileNumber) {
        return getByIdentifier(mobileNumber);
    }

    @GetMapping("/by-identifier/{identifier}")
    @Operation(summary = "Get partner application by mobile number or email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getByIdentifier(@PathVariable(name = "identifier") String identifier) {
        String clean = identifier != null ? identifier.trim() : "";
        boolean isEmail = clean.contains("@");
        String cleanMobile = clean.replaceAll("\\D", "").trim();

        Optional<PartnerApplicationEntity> appOpt = isEmail
                ? partnerApplicationRepository.findFirstByEmailOrderByCreatedAtDesc(clean)
                : partnerApplicationRepository.findFirstByMobileNumberOrderByCreatedAtDesc(cleanMobile);
        Optional<DriverEntity> existingDriver = isEmail
                ? driverRepository.findByEmail(clean)
                : driverRepository.findByPhone(cleanMobile);

        if (appOpt.isEmpty() && existingDriver.isEmpty()) {
            return ResponseEntity.status(404).body(ApiResponse.error("No partner application or driver account found for: " + clean));
        }

        PartnerApplicationEntity app = appOpt.orElse(null);
        DriverEntity d = existingDriver.orElse(null);

        // Keep DriverEntity in sync with latest real partner application if present
        if (d != null && app != null) {
            boolean updated = false;
            if (app.getFullName() != null && !app.getFullName().isBlank() && !app.getFullName().equals(d.getName())) {
                d.setName(app.getFullName().trim());
                updated = true;
            }
            if (app.getVehicleNumber() != null && !app.getVehicleNumber().isBlank() && !app.getVehicleNumber().equals(d.getActiveVehicleId())) {
                d.setActiveVehicleId(app.getVehicleNumber().trim());
                updated = true;
            }
            if (app.getLicenseNumber() != null && !app.getLicenseNumber().isBlank() && !app.getLicenseNumber().equals(d.getLicenseNumber())) {
                d.setLicenseNumber(app.getLicenseNumber().trim());
                updated = true;
            }
            if (updated) {
                driverRepository.save(d);
            }
        }

        String st = app != null && app.getStatus() != null ? app.getStatus().toUpperCase() : "APPROVED";
        boolean isApproved = "APPROVED".equalsIgnoreCase(st) || "ACCEPTED".equalsIgnoreCase(st) || d != null;

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("status", isApproved ? "APPROVED" : st);
        map.put("accessGranted", isApproved);
        map.put("applicationNumber", app != null && app.getApplicationNumber() != null ? app.getApplicationNumber() : "");
        map.put("name", app != null && app.getFullName() != null && !app.getFullName().isBlank()
                ? app.getFullName()
                : (d != null ? d.getName() : ""));
        map.put("mobileNumber", app != null && app.getMobileNumber() != null ? app.getMobileNumber() : (d != null ? d.getPhone() : cleanMobile));
        map.put("email", app != null && app.getEmail() != null ? app.getEmail() : (d != null ? d.getEmail() : (isEmail ? clean : "")));
        map.put("city", app != null && app.getCity() != null ? app.getCity() : "");
        map.put("area", app != null && app.getArea() != null ? app.getArea() : "");
        map.put("zone", app != null && app.getZone() != null ? app.getZone() : "");
        String address = app != null && app.getAddress() != null && !app.getAddress().isBlank()
                ? app.getAddress()
                : (app != null ? app.getBusinessDetails() : "");
        map.put("address", address);
        String vNum = app != null && app.getVehicleNumber() != null && !app.getVehicleNumber().isBlank()
                ? app.getVehicleNumber().trim()
                : (d != null && d.getActiveVehicleId() != null && !d.getActiveVehicleId().equalsIgnoreCase("TN09AB1234") ? d.getActiveVehicleId() : "");
        map.put("vehicleNumber", vNum);

        String lNum = app != null && app.getLicenseNumber() != null && !app.getLicenseNumber().isBlank()
                ? app.getLicenseNumber().trim()
                : (d != null && d.getLicenseNumber() != null && !d.getLicenseNumber().startsWith("TN-99-2026-") ? d.getLicenseNumber() : "");
        map.put("licenseNumber", lNum);
        map.put("dateOfBirth", app != null ? app.getDateOfBirth() : null);
        map.put("aadhaarNumber", app != null ? app.getAadhaarNumber() : null);
        map.put("aadhaarUrl", app != null ? app.getAadhaarUrl() : null);
        map.put("photoUrl", app != null ? app.getPhotoUrl() : null);
        map.put("licenseUrl", app != null ? app.getLicenseUrl() : null);
        map.put("rcUrl", app != null ? app.getRcUrl() : null);
        map.put("driverId", d != null ? d.getId() : (app != null ? app.getId() : null));
        map.put("id", app != null ? app.getId() : (d != null ? d.getId() : null));
        map.put("businessDetails", app != null ? app.getBusinessDetails() : null);
        map.put("rating", d != null && d.getRating() != null ? d.getRating() : 5.0);

        if (isApproved) {
            map.put("message", "Account approved. Access granted.");
        } else if ("REJECTED".equalsIgnoreCase(st)) {
            map.put("message", "Your application has been rejected by Admin. Please contact support.");
        } else {
            map.put("message", "Your partner application (" + (app != null ? app.getApplicationNumber() : "") + ") is pending admin approval.");
        }

        return ResponseEntity.ok(ApiResponse.success("Partner details retrieved", map));
    }

    @PostMapping("/login")
    @Operation(summary = "Partner login using mobile number or email and password")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(@RequestBody Map<String, String> body) {
        String identifier = body.getOrDefault("identifier", body.getOrDefault("usernameOrEmail", body.getOrDefault("mobileNumber", ""))).trim();
        String password = body.getOrDefault("password", "").trim();

        if (identifier.isEmpty() || password.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Mobile number/Email and password are required"));
        }

        boolean isEmail = identifier.contains("@");
        String cleanMobile = identifier.replaceAll("\\D", "").trim();

        Optional<PartnerApplicationEntity> appOpt = isEmail
                ? partnerApplicationRepository.findFirstByEmailOrderByCreatedAtDesc(identifier)
                : partnerApplicationRepository.findFirstByMobileNumberOrderByCreatedAtDesc(cleanMobile);
        Optional<DriverEntity> existingDriver = isEmail
                ? driverRepository.findByEmail(identifier)
                : driverRepository.findByPhone(cleanMobile);

        if (appOpt.isEmpty() && existingDriver.isEmpty()) {
            return ResponseEntity.status(404).body(ApiResponse.error("No partner account found for: " + identifier));
        }

        PartnerApplicationEntity app = appOpt.orElse(null);
        DriverEntity d = existingDriver.orElse(null);

        // Verify password
        boolean passwordValid = false;
        if (app != null && app.getPassword() != null && !app.getPassword().isBlank()) {
            String stored = app.getPassword();
            if (stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$")) {
                passwordValid = passwordEncoder.matches(password, stored);
            } else {
                passwordValid = stored.equals(password);
            }
        } else {
            passwordValid = true; // No password restriction if not set
        }

        if (!passwordValid) {
            return ResponseEntity.status(401).body(ApiResponse.error("Invalid password. Please check your credentials."));
        }

        String st = app != null && app.getStatus() != null ? app.getStatus().toUpperCase() : "APPROVED";
        boolean isApproved = "APPROVED".equalsIgnoreCase(st) || "ACCEPTED".equalsIgnoreCase(st) || d != null;

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("status", isApproved ? "APPROVED" : st);
        map.put("accessGranted", isApproved);
        map.put("name", app != null && app.getFullName() != null ? app.getFullName() : (d != null ? d.getName() : "Partner"));
        map.put("mobileNumber", app != null && app.getMobileNumber() != null ? app.getMobileNumber() : (d != null ? d.getPhone() : cleanMobile));
        map.put("email", app != null && app.getEmail() != null ? app.getEmail() : (d != null ? d.getEmail() : identifier));
        map.put("city", app != null && app.getCity() != null ? app.getCity() : "");
        map.put("area", app != null && app.getArea() != null ? app.getArea() : "");
        map.put("zone", app != null && app.getZone() != null ? app.getZone() : "");
        map.put("dateOfBirth", app != null ? app.getDateOfBirth() : null);
        map.put("aadhaarNumber", app != null ? app.getAadhaarNumber() : null);
        map.put("aadhaarUrl", app != null ? app.getAadhaarUrl() : null);
        map.put("licenseUrl", app != null ? app.getLicenseUrl() : null);
        map.put("vehicleNumber", app != null && app.getVehicleNumber() != null ? app.getVehicleNumber() : (d != null ? d.getActiveVehicleId() : ""));
        map.put("licenseNumber", app != null && app.getLicenseNumber() != null ? app.getLicenseNumber() : (d != null ? d.getLicenseNumber() : ""));
        map.put("driverId", d != null ? d.getId() : (app != null ? app.getId() : null));
        map.put("id", app != null ? app.getId() : (d != null ? d.getId() : null));
        map.put("applicationNumber", app != null && app.getApplicationNumber() != null ? app.getApplicationNumber() : "");
        map.put("businessDetails", app != null ? app.getBusinessDetails() : null);
        map.put("photoUrl", app != null ? app.getPhotoUrl() : null);
        map.put("rcUrl", app != null ? app.getRcUrl() : null);
        map.put("rating", d != null && d.getRating() != null ? d.getRating() : 5.0);

        if (!isApproved) {
            if ("REJECTED".equalsIgnoreCase(st)) {
                return ResponseEntity.status(403).body(ApiResponse.error("Your partner application was rejected by Admin."));
            }
            return ResponseEntity.status(403).body(ApiResponse.error("Your application is PENDING admin approval. Please wait for approval in the Admin Panel."));
        }

        return ResponseEntity.ok(ApiResponse.success("Login successful", map));
    }

    @PostMapping
    @Operation(summary = "Create a partner application")
    public ResponseEntity<ApiResponse<PartnerApplicationEntity>> create(@RequestBody PartnerApplicationEntity application) {
        if (application.getApplicationNumber() == null || application.getApplicationNumber().isEmpty()) {
            application.setApplicationNumber("PA-" + (10000 + new Random().nextInt(90000)));
        }
        
        // Normalize source
        String src = application.getSource();
        if (src == null || src.trim().isEmpty()) {
            application.setSource("MOBILE_APP");
        } else {
            src = src.trim();
            if (src.equalsIgnoreCase("Website") || src.equalsIgnoreCase("WEBSITE") || src.equalsIgnoreCase("Web")) {
                application.setSource("WEBSITE");
            } else {
                application.setSource("MOBILE_APP");
            }
        }

        if (application.getAddress() == null || application.getAddress().isBlank() || application.getAddress().trim().startsWith("{")) {
            List<String> parts = new ArrayList<>();
            if (application.getArea() != null && !application.getArea().isBlank()) parts.add(application.getArea().trim());
            if (application.getZone() != null && !application.getZone().isBlank()) parts.add(application.getZone().trim());
            if (application.getCity() != null && !application.getCity().isBlank()) parts.add(application.getCity().trim());
            if (application.getState() != null && !application.getState().isBlank()) parts.add(application.getState().trim());
            application.setAddress(!parts.isEmpty() ? String.join(", ", parts) : "Registered Partner Address");
        }

        if (application.getStatus() == null || application.getStatus().isEmpty()) {
            application.setStatus("PENDING");
        }

        if (application.getPassword() == null || application.getPassword().isBlank()) {
            application.setPassword(passwordEncoder.encode("Partner@123"));
        } else {
            application.setPassword(passwordEncoder.encode(application.getPassword()));
        }
        extractDocumentsIfMissing(application);
        PartnerApplicationEntity saved = partnerApplicationRepository.save(application);

        // Auto-register driver in database from submitted partner form
        try {
            String phone = saved.getMobileNumber();
            boolean isCdp = saved.getPartnershipType() != null && 
                (saved.getPartnershipType().toLowerCase().contains("cylinder") || 
                 saved.getPartnershipType().toLowerCase().contains("lpg") || 
                 saved.getPartnershipType().toLowerCase().contains("distributor") || 
                 saved.getPartnershipType().toLowerCase().contains("delivery"));
            String prefix = isCdp ? "AAZ-CDP-" : "AAZ-WPP-";
            long count = driverRepository.count() + 1;
            String code = String.format("%s%04d", prefix, count);

            DriverEntity driver = driverRepository.findByPhone(phone)
                    .orElseGet(() -> DriverEntity.builder()
                            .name(saved.getFullName() != null ? saved.getFullName() : "Partner Driver")
                            .email(saved.getEmail() != null ? saved.getEmail() : phone + "@aazhyorin.com")
                            .phone(phone)
                            .licenseNumber(saved.getLicenseNumber() != null && !saved.getLicenseNumber().isBlank() 
                                    ? saved.getLicenseNumber().trim() 
                                    : "LIC-" + System.currentTimeMillis() % 100000)
                            .rating(5.0)
                            .completedPickups(0)
                            .activeVehicleId(saved.getVehicleNumber() != null ? saved.getVehicleNumber().trim() : "")
                            .attendanceStatus("Present")
                            .driverCode(code)
                            .partnershipType(saved.getPartnershipType())
                            .status(DriverStatus.ONLINE)
                            .build());

            if (saved.getFullName() != null && !saved.getFullName().isBlank()) {
                driver.setName(saved.getFullName().trim());
            }
            if (saved.getLicenseNumber() != null && !saved.getLicenseNumber().isBlank()) {
                driver.setLicenseNumber(saved.getLicenseNumber().trim());
            }
            if (saved.getVehicleNumber() != null && !saved.getVehicleNumber().isBlank()) {
                driver.setActiveVehicleId(saved.getVehicleNumber().trim());
            }
            driver.setPartnershipType(saved.getPartnershipType());
            if (driver.getDriverCode() == null || driver.getDriverCode().isBlank()) {
                driver.setDriverCode(code);
            }
            driver.setStatus(DriverStatus.ONLINE);
            driverRepository.save(driver);
        } catch (Exception ignored) {}

        syncVehicleForPartner(saved);

        return ResponseEntity.ok(ApiResponse.success("Partner application submitted successfully. Data stored in database.", saved));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update partner application status")
    public ResponseEntity<ApiResponse<PartnerApplicationEntity>> updateStatus(
            @PathVariable(name = "id") String id,
            @RequestParam(name = "status") String status) {

        String newStatus = status.toUpperCase();
        return partnerApplicationRepository.findById(id)
                .map(app -> {
                    if (app.getAddress() == null || app.getAddress().isBlank() || app.getAddress().trim().startsWith("{")) {
                        List<String> parts = new ArrayList<>();
                        if (app.getArea() != null && !app.getArea().isBlank()) parts.add(app.getArea().trim());
                        if (app.getZone() != null && !app.getZone().isBlank()) parts.add(app.getZone().trim());
                        if (app.getCity() != null && !app.getCity().isBlank()) parts.add(app.getCity().trim());
                        if (app.getState() != null && !app.getState().isBlank()) parts.add(app.getState().trim());
                        app.setAddress(!parts.isEmpty() ? String.join(", ", parts) : "Registered Partner Address");
                    }
                    if ("APPROVED".equals(newStatus) || "ACCEPTED".equals(newStatus)) {
                        partnerLoginProvisioningService.provision(app);
                    }
                    app.setStatus(newStatus);
                    PartnerApplicationEntity updated = partnerApplicationRepository.save(app);

                    // If APPROVED, auto-register / approve DriverEntity in database using real application data (no mock data)
                    if ("APPROVED".equals(newStatus) || "ACCEPTED".equals(newStatus)) {
                        String phone = app.getMobileNumber();
                        boolean isDis = app.getPartnershipType() != null && app.getPartnershipType().toLowerCase().contains("distributor");
                        boolean isCdp = app.getPartnershipType() != null && 
                            (app.getPartnershipType().toLowerCase().contains("cylinder") || 
                             app.getPartnershipType().toLowerCase().contains("lpg") || 
                             app.getPartnershipType().toLowerCase().contains("delivery"));
                        String prefix = isDis ? "AAZ-DIS-" : (isCdp ? "AAZ-CDP-" : "AAZ-WPP-");
                        long count = driverRepository.count() + 1;
                        String code = String.format("%s%04d", prefix, count);

                        DriverEntity driver = driverRepository.findByPhone(phone)
                                .orElseGet(() -> DriverEntity.builder()
                                        .name(app.getFullName() != null ? app.getFullName() : "Partner Driver")
                                        .email(app.getEmail() != null ? app.getEmail() : phone + "@aazhyorin.com")
                                        .phone(phone)
                                        .licenseNumber(app.getLicenseNumber() != null ? app.getLicenseNumber().trim() : "LIC-" + System.currentTimeMillis() % 100000)
                                        .rating(5.0)
                                        .completedPickups(0)
                                        .activeVehicleId(app.getVehicleNumber() != null ? app.getVehicleNumber().trim() : "")
                                        .attendanceStatus("Present")
                                        .driverCode(code)
                                        .partnershipType(app.getPartnershipType())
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
                        driver.setPartnershipType(app.getPartnershipType());
                        if (driver.getDriverCode() == null || driver.getDriverCode().isBlank()) {
                            driver.setDriverCode(code);
                        }
                        driver.setStatus(DriverStatus.ONLINE);
                        driverRepository.save(driver);
                    }

                    syncVehicleForPartner(app);

                    return ResponseEntity.ok(ApiResponse.success("Status updated to " + newStatus + ". Driver account updated.", updated));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update partner application details (vehicle, bank details, profile info)")
    public ResponseEntity<ApiResponse<PartnerApplicationEntity>> update(
            @PathVariable(name = "id") String id,
            @RequestBody Map<String, Object> updates) {
        String clean = id != null ? id.trim() : "";
        Optional<PartnerApplicationEntity> appOpt = partnerApplicationRepository.findById(clean);
        if (appOpt.isEmpty()) {
            boolean isEmail = clean.contains("@");
            String cleanMobile = clean.replaceAll("\\D", "").trim();
            appOpt = isEmail
                    ? partnerApplicationRepository.findFirstByEmailOrderByCreatedAtDesc(clean)
                    : partnerApplicationRepository.findFirstByMobileNumberOrderByCreatedAtDesc(cleanMobile);
        }

        return appOpt.map(app -> {
            if (updates.containsKey("fullName") && updates.get("fullName") != null) {
                app.setFullName(updates.get("fullName").toString().trim());
            }
            if (updates.containsKey("name") && updates.get("name") != null) {
                app.setFullName(updates.get("name").toString().trim());
            }
            if (updates.containsKey("email") && updates.get("email") != null) {
                app.setEmail(updates.get("email").toString().trim());
            }
            if (updates.containsKey("vehicleNumber") && updates.get("vehicleNumber") != null) {
                app.setVehicleNumber(updates.get("vehicleNumber").toString().trim());
            }
            if (updates.containsKey("licenseNumber") && updates.get("licenseNumber") != null) {
                app.setLicenseNumber(updates.get("licenseNumber").toString().trim());
            }
            if (updates.containsKey("aadhaarNumber") && updates.get("aadhaarNumber") != null) {
                app.setAadhaarNumber(updates.get("aadhaarNumber").toString().trim());
            }
            if (updates.containsKey("city") && updates.get("city") != null) {
                app.setCity(updates.get("city").toString().trim());
            }
            if (updates.containsKey("area") && updates.get("area") != null) {
                app.setArea(updates.get("area").toString().trim());
            }
            if (updates.containsKey("zone") && updates.get("zone") != null) {
                app.setZone(updates.get("zone").toString().trim());
            }
            if (updates.containsKey("state") && updates.get("state") != null) {
                app.setState(updates.get("state").toString().trim());
            }
            if (updates.containsKey("address") && updates.get("address") != null) {
                app.setAddress(updates.get("address").toString().trim());
            }
            if (updates.containsKey("dateOfBirth") && updates.get("dateOfBirth") != null) {
                app.setDateOfBirth(updates.get("dateOfBirth").toString().trim());
            }
            if (updates.containsKey("partnershipType") && updates.get("partnershipType") != null) {
                app.setPartnershipType(updates.get("partnershipType").toString().trim());
            }
            if (updates.containsKey("photoUrl") && updates.get("photoUrl") != null) {
                app.setPhotoUrl(updates.get("photoUrl").toString().trim());
            }
            if (updates.containsKey("aadhaarUrl") && updates.get("aadhaarUrl") != null) {
                app.setAadhaarUrl(updates.get("aadhaarUrl").toString().trim());
            }
            if (updates.containsKey("licenseUrl") && updates.get("licenseUrl") != null) {
                app.setLicenseUrl(updates.get("licenseUrl").toString().trim());
            }
            if (updates.containsKey("rcUrl") && updates.get("rcUrl") != null) {
                app.setRcUrl(updates.get("rcUrl").toString().trim());
            }
            if (updates.containsKey("businessDetails") && updates.get("businessDetails") != null) {
                app.setBusinessDetails(updates.get("businessDetails").toString());
            }
            PartnerApplicationEntity saved = partnerApplicationRepository.save(app);

            // Sync driver if exists
            if (app.getMobileNumber() != null) {
                driverRepository.findByPhone(app.getMobileNumber()).ifPresent(driver -> {
                    if (app.getFullName() != null) driver.setName(app.getFullName());
                    if (app.getVehicleNumber() != null) driver.setActiveVehicleId(app.getVehicleNumber());
                    if (app.getLicenseNumber() != null) driver.setLicenseNumber(app.getLicenseNumber());
                    if (app.getPartnershipType() != null) {
                        driver.setPartnershipType(app.getPartnershipType());
                        boolean isDis = app.getPartnershipType().toLowerCase().contains("distributor");
                        boolean isCdp = app.getPartnershipType().toLowerCase().contains("cylinder") || app.getPartnershipType().toLowerCase().contains("lpg") || app.getPartnershipType().toLowerCase().contains("delivery");
                        String prefix = isDis ? "AAZ-DIS-" : (isCdp ? "AAZ-CDP-" : "AAZ-WPP-");
                        if (driver.getDriverCode() != null && driver.getDriverCode().length() >= 8) {
                            driver.setDriverCode(prefix + driver.getDriverCode().substring(driver.getDriverCode().length() - 4));
                        }
                    }
                    driverRepository.save(driver);
                });
            }

            syncVehicleForPartner(saved);

            return ResponseEntity.ok(ApiResponse.success("Partner details updated successfully", saved));
        }).orElseGet(() -> ResponseEntity.status(404).body(ApiResponse.error("Partner application not found: " + clean)));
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

    private void syncVehicleForPartner(PartnerApplicationEntity app) {
        if (app == null) return;
        try {
            String vNum = app.getVehicleNumber();
            if (vNum == null || vNum.isBlank()) {
                if (app.getBusinessDetails() != null && app.getBusinessDetails().contains("Vehicle:")) {
                    int idx = app.getBusinessDetails().indexOf("Vehicle:");
                    String sub = app.getBusinessDetails().substring(idx + 8).trim();
                    if (!sub.isBlank()) {
                        vNum = sub.split("[ ,;\\n]")[0].trim();
                    }
                }
            }
            if (vNum != null && !vNum.isBlank() && !vNum.equalsIgnoreCase("N/A")) {
                String cleanNum = vNum.trim();
                boolean exists = vehicleRepository.findAll().stream()
                        .anyMatch(v -> v.getPlateNumber() != null && v.getPlateNumber().equalsIgnoreCase(cleanNum));
                if (!exists) {
                    boolean isCdp = app.getPartnershipType() != null && 
                        (app.getPartnershipType().toLowerCase().contains("cylinder") || 
                         app.getPartnershipType().toLowerCase().contains("lpg") || 
                         app.getPartnershipType().toLowerCase().contains("distributor") || 
                         app.getPartnershipType().toLowerCase().contains("delivery"));

                    String vModel = "Electric Cargo Loader";
                    String vType = isCdp ? "Cylinder Carrier" : "Electric Pickup";

                    if (app.getBusinessDetails() != null && !app.getBusinessDetails().isBlank()) {
                        try {
                            com.fasterxml.jackson.databind.JsonNode bNode = new com.fasterxml.jackson.databind.ObjectMapper().readTree(app.getBusinessDetails());
                            if (bNode.hasNonNull("vehicleModel") && !bNode.get("vehicleModel").asText().isBlank()) {
                                vModel = bNode.get("vehicleModel").asText().trim();
                            }
                            if (bNode.hasNonNull("vehicleType") && !bNode.get("vehicleType").asText().isBlank()) {
                                vType = bNode.get("vehicleType").asText().trim();
                            }
                        } catch (Exception ignored) {}
                    }

                    String driverName = app.getFullName() != null && !app.getFullName().isBlank() ? app.getFullName().trim() : "Partner Driver";

                    VehicleEntity newVeh = VehicleEntity.builder()
                            .plateNumber(cleanNum)
                            .model(vModel)
                            .type(vType)
                            .status(VehicleStatus.ACTIVE)
                            .fuelLevel(85 + (int)(Math.random() * 15))
                            .currentDriverId(driverName)
                            .maintenanceDue(java.time.LocalDate.now().plusMonths(2).toString())
                            .insuranceExpiry(java.time.LocalDate.now().plusYears(1).toString())
                            .lat(13.0827)
                            .lng(80.2707)
                            .build();

                    vehicleRepository.save(newVeh);
                }
            }
        } catch (Exception ignored) {}
    }
}
