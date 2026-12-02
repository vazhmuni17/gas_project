package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.dto.AuthRequest;
import com.aazhyorin.backend.dto.JwtAuthResponse;
import com.aazhyorin.backend.dto.RegisterRequest;
import com.aazhyorin.backend.entity.UserEntity;
import com.aazhyorin.backend.security.UserPrincipal;
import com.aazhyorin.backend.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.aazhyorin.backend.entity.DriverEntity;
import com.aazhyorin.backend.entity.PartnerApplicationEntity;
import com.aazhyorin.backend.repository.DriverRepository;
import com.aazhyorin.backend.repository.PartnerApplicationRepository;
import com.aazhyorin.backend.repository.UserRepository;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Endpoints for user login, registration, and session info")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final PartnerApplicationRepository partnerApplicationRepository;

    @PostMapping("/login")
    @Operation(summary = "Login with username/email and password")
    public ResponseEntity<ApiResponse<JwtAuthResponse>> login(@Valid @RequestBody AuthRequest request) {
        JwtAuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/register")
    @Operation(summary = "Register new user or customer account")
    public ResponseEntity<ApiResponse<UserEntity>> register(@Valid @RequestBody RegisterRequest request) {
        UserEntity user = authService.register(request);
        return ResponseEntity.ok(ApiResponse.success("User registered successfully", user));
    }

    @GetMapping("/me")
    @Operation(summary = "Get currently authenticated user details")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        UserEntity user = null;
        if (userPrincipal != null && userPrincipal.getId() != null) {
            user = userRepository.findById(userPrincipal.getId()).orElse(null);
        }
        if (user == null) {
            user = userRepository.findByEmail("admin@aazhyorin.com")
                    .orElseGet(() -> userRepository.findAll().stream().findFirst().orElse(null));
        }

        String userId = user != null ? user.getId() : (userPrincipal != null ? userPrincipal.getId() : "ADMIN-001");
        String name = user != null && user.getName() != null ? user.getName() : (userPrincipal != null ? userPrincipal.getName() : "Administrator");
        String username = user != null ? user.getUsername() : (userPrincipal != null ? userPrincipal.getUsername() : "admin");
        String email = user != null ? user.getEmail() : (userPrincipal != null ? userPrincipal.getEmail() : "admin@aazhyorin.com");
        String role = user != null ? user.getRole().name() : (userPrincipal != null ? userPrincipal.getRole().name() : "SUPER_ADMIN");
        String mobile = user != null && user.getMobile() != null ? user.getMobile().trim() : "9876543210";

        Optional<PartnerApplicationEntity> appOpt = mobile.isEmpty() 
                ? Optional.empty() 
                : partnerApplicationRepository.findFirstByMobileNumberOrderByCreatedAtDesc(mobile);
        Optional<DriverEntity> driverOpt = mobile.isEmpty() 
                ? Optional.empty() 
                : driverRepository.findByPhone(mobile);

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", userId);
        map.put("driverId", driverOpt.map(DriverEntity::getId).orElse(userId));
        map.put("name", name);
        map.put("username", username);
        map.put("email", email);
        map.put("mobile", mobile);
        map.put("role", role);
        map.put("status", user != null ? user.getStatus().name() : "ACTIVE");

        String city = user != null && user.getCity() != null && !user.getCity().isBlank()
                ? user.getCity()
                : (appOpt.map(PartnerApplicationEntity::getCity).orElse(""));
        map.put("city", city);

        String address = user != null && user.getAddressLine1() != null && !user.getAddressLine1().isBlank()
                ? user.getAddressLine1()
                : (appOpt.map(app -> app.getAddress() != null && !app.getAddress().isBlank() ? app.getAddress() : app.getBusinessDetails()).orElse(""));
        map.put("address", address != null ? address : "");

        String avatar = user != null && user.getAvatar() != null && !user.getAvatar().isBlank()
                ? user.getAvatar()
                : (appOpt.map(PartnerApplicationEntity::getPhotoUrl).orElse(""));
        map.put("avatar", avatar != null ? avatar : "");

        map.put("applicationNumber", appOpt.map(PartnerApplicationEntity::getApplicationNumber).orElse(""));

        String vehicle = appOpt.map(PartnerApplicationEntity::getVehicleNumber).filter(s -> !s.isBlank())
                .orElse(driverOpt.map(DriverEntity::getActiveVehicleId).filter(s -> !s.isBlank()).orElse(""));
        map.put("vehicleNumber", vehicle);

        String license = appOpt.map(PartnerApplicationEntity::getLicenseNumber).filter(s -> !s.isBlank())
                .orElse(driverOpt.map(DriverEntity::getLicenseNumber).filter(s -> !s.isBlank()).orElse(""));
        map.put("licenseNumber", license);

        map.put("rating", driverOpt.map(DriverEntity::getRating).orElse(5.0));
        map.put("authorities", userPrincipal != null ? userPrincipal.getAuthorities() : java.util.List.of());

        return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", map));
    }
}
