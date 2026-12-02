package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.PartnerApplicationEntity;
import com.aazhyorin.backend.entity.UserEntity;
import com.aazhyorin.backend.enums.UserRole;
import com.aazhyorin.backend.enums.UserStatus;
import com.aazhyorin.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PartnerLoginProvisioningService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private String resolveCleanAddress(PartnerApplicationEntity app) {
        String addr = app.getAddress();
        if (addr != null && !addr.isBlank() && !addr.trim().startsWith("{")) {
            String clean = addr.trim();
            return clean.length() > 250 ? clean.substring(0, 250) : clean;
        }
        List<String> parts = new ArrayList<>();
        if (app.getArea() != null && !app.getArea().isBlank()) parts.add(app.getArea().trim());
        if (app.getZone() != null && !app.getZone().isBlank()) parts.add(app.getZone().trim());
        if (app.getCity() != null && !app.getCity().isBlank()) parts.add(app.getCity().trim());
        if (app.getState() != null && !app.getState().isBlank()) parts.add(app.getState().trim());
        String joined = String.join(", ", parts);
        if (joined.isEmpty()) {
            joined = "Registered Partner Address";
        }
        return joined.length() > 250 ? joined.substring(0, 250) : joined;
    }

    @Transactional
    public void provision(PartnerApplicationEntity app) {
        String mobile = app.getMobileNumber() == null ? "" : app.getMobileNumber().trim();
        String email = app.getEmail() == null ? "" : app.getEmail().trim();
        String suppliedPassword = app.getPassword();
        if (mobile.isEmpty() || email.isEmpty() || suppliedPassword == null || suppliedPassword.isBlank()) {
            throw new IllegalStateException("Partner must have mobile, email and signup password before approval");
        }
        UserEntity user = userRepository.findByMobile(mobile).orElse(null);
        UserEntity byEmail = userRepository.findByEmail(email).orElse(null);
        if (user != null && byEmail != null && !user.getId().equals(byEmail.getId())) {
            throw new IllegalStateException("Mobile and email belong to different user accounts");
        }
        if (user == null) user = byEmail;
        String cleanAddress = resolveCleanAddress(app);
        if (user != null) {
            if (user.getRole() != UserRole.DRIVER && user.getRole() != UserRole.DELIVERY_EXECUTIVE) {
                // Upgrade/assign partner role so existing customer accounts can successfully be approved as partners
                user.setRole(UserRole.DRIVER);
            }
            if (mobile != null && !mobile.isBlank()) {
                user.setMobile(mobile);
            }
            if (email != null && !email.isBlank()) {
                user.setEmail(email);
            }
            // Keep profile details synchronized with latest application
            if (app.getFullName() != null && !app.getFullName().isBlank()) {
                user.setName(app.getFullName().trim());
            }
            if (app.getCity() != null && !app.getCity().isBlank()) {
                user.setCity(app.getCity().trim());
            }
            user.setAddressLine1(cleanAddress);
            if (app.getPhotoUrl() != null && !app.getPhotoUrl().isBlank()) {
                user.setAvatar(app.getPhotoUrl().trim());
            }
            user.setStatus(UserStatus.ACTIVE);
        } else {
            String username = "partner_" + mobile;
            if (userRepository.existsByUsername(username)) {
                username = "partner_" + UUID.randomUUID().toString().substring(0, 12);
            }
            String encoded = suppliedPassword.startsWith("$2a$") || suppliedPassword.startsWith("$2b$") || suppliedPassword.startsWith("$2y$")
                    ? suppliedPassword : passwordEncoder.encode(suppliedPassword);
            user = UserEntity.builder()
                    .name(app.getFullName() != null ? app.getFullName().trim() : "Partner")
                    .username(username)
                    .email(email)
                    .mobile(mobile)
                    .password(encoded)
                    .role(UserRole.DRIVER)
                    .status(UserStatus.ACTIVE)
                    .city(app.getCity())
                    .addressLine1(cleanAddress)
                    .avatar(app.getPhotoUrl())
                    .build();
        }
        userRepository.save(user);
    }
}
