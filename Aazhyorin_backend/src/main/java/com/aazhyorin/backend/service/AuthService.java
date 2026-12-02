package com.aazhyorin.backend.service;

import com.aazhyorin.backend.dto.AuthRequest;
import com.aazhyorin.backend.dto.JwtAuthResponse;
import com.aazhyorin.backend.dto.RegisterRequest;
import com.aazhyorin.backend.exception.BadRequestException;
import com.aazhyorin.backend.entity.CustomerEntity;
import com.aazhyorin.backend.entity.UserEntity;
import com.aazhyorin.backend.enums.UserRole;
import com.aazhyorin.backend.enums.UserStatus;
import com.aazhyorin.backend.repository.CustomerRepository;
import com.aazhyorin.backend.repository.UserRepository;
import com.aazhyorin.backend.security.JwtTokenProvider;
import com.aazhyorin.backend.security.UserPrincipal;
import com.aazhyorin.backend.service.AuditLogService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuditLogService auditLogService;
    private final EmailService emailService;

    public AuthService(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider tokenProvider,
            AuditLogService auditLogService,
            EmailService emailService) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.auditLogService = auditLogService;
        this.emailService = emailService;
    }

    @Transactional
    public JwtAuthResponse login(AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsernameOrEmail(),
                        request.getPassword()
                )
        );

        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        String accessToken = tokenProvider.generateToken(authentication);
        String refreshToken = tokenProvider.generateRefreshToken(authentication);

                // Update login metadata safely and send welcome email on first login
                userRepository.findById(userPrincipal.getId()).ifPresent(user -> {
                        Integer currentCount = user.getLoginCount() != null ? user.getLoginCount() : 0;
                        boolean firstLogin = currentCount == 0;
                        user.setLastLogin(LocalDateTime.now());
                        user.setLoginCount(currentCount + 1);
                        userRepository.save(user);

                        if (firstLogin) {
                                try {
                                        emailService.sendWelcomeEmail(user);
                                } catch (Exception ignored) {
                                }
                        }
                });

        UserEntity userEntity = userRepository.findById(userPrincipal.getId()).orElse(null);

        return JwtAuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .id(userPrincipal.getId())
                .userId(userPrincipal.getId())
                .username(userPrincipal.getUsername())
                .email(userPrincipal.getEmail())
                .mobile(userEntity != null ? userEntity.getMobile() : null)
                .name(userPrincipal.getName())
                .role(userPrincipal.getRole())
                .user(userEntity)
                .build();
    }

    @Transactional
    public UserEntity register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email address already registered: " + request.getEmail());
        }

        if (request.getMobile() != null && !request.getMobile().isBlank() && userRepository.existsByMobile(request.getMobile())) {
            throw new BadRequestException("Mobile number already registered: " + request.getMobile());
        }

        String username = request.getUsername() != null && !request.getUsername().isBlank()
                ? request.getUsername()
                : request.getEmail().split("@")[0] + "_" + UUID.randomUUID().toString().substring(0, 4);

        if (userRepository.existsByUsername(username)) {
            username = username + "_" + System.currentTimeMillis() % 1000;
        }

        UserRole role = request.getRole() != null ? request.getRole() : UserRole.CUSTOMER;

        UserEntity user = UserEntity.builder()
                .name(request.getName())
                .username(username)
                .email(request.getEmail())
                .mobile(request.getMobile())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .status(UserStatus.ACTIVE)
                .addressLine1(request.getAddress())
                .city(request.getCity())
                .pincode(request.getPincode())
                .loginCount(0)
                .build();

        UserEntity savedUser = userRepository.save(user);

        // If role is CUSTOMER, sync with CustomerEntity
        if (role == UserRole.CUSTOMER) {
            CustomerEntity customer = CustomerEntity.builder()
                    .id(savedUser.getId())
                    .name(savedUser.getName())
                    .email(savedUser.getEmail())
                    .phone(savedUser.getMobile())
                    .address(request.getAddress())
                    .city(request.getCity())
                    .pincode(request.getPincode())
                    .customerType(request.getCustomerType())
                    .businessName(request.getBusinessName())
                    .gstNumber(request.getGstNumber())
                    .referralCode("AZ" + UUID.randomUUID().toString().substring(0, 6).toUpperCase())
                    .status(UserStatus.ACTIVE)
                    .joinedDate(LocalDateTime.now().toLocalDate().toString())
                    .build();
            customerRepository.save(customer);
        }

        auditLogService.createAuditLog(
                "User Registration",
                "Auth",
                String.format(
                        "New user registered: %s (%s) with username %s",
                        savedUser.getName(),
                        savedUser.getEmail(),
                        savedUser.getUsername()),
                null,
                null);

        // Send welcome email asynchronously (best-effort)
        try {
            emailService.sendWelcomeEmail(savedUser);
        } catch (Exception ignored) {
        }

        return savedUser;
    }
}
