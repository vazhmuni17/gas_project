package com.aazhyorin.backend.config;

import com.aazhyorin.backend.entity.FaqEntity;
import com.aazhyorin.backend.entity.UserEntity;
import com.aazhyorin.backend.enums.UserRole;
import com.aazhyorin.backend.enums.UserStatus;
import com.aazhyorin.backend.repository.FaqRepository;
import com.aazhyorin.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.aazhyorin.backend.entity.ServiceAreaEntity;
import com.aazhyorin.backend.repository.ServiceAreaRepository;
import com.aazhyorin.backend.entity.DriverEntity;
import com.aazhyorin.backend.entity.VehicleEntity;
import com.aazhyorin.backend.enums.DriverStatus;
import com.aazhyorin.backend.enums.VehicleStatus;
import com.aazhyorin.backend.repository.DriverRepository;
import com.aazhyorin.backend.repository.VehicleRepository;
import org.springframework.jdbc.core.JdbcTemplate;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final FaqRepository faqRepository;
    private final ServiceAreaRepository serviceAreaRepository;
    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        // Automatically migrate varchar(255) columns to TEXT in PostgreSQL if not already done
        try {
            jdbcTemplate.execute("ALTER TABLE users ALTER COLUMN avatar TYPE TEXT");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE users ALTER COLUMN address_line1 TYPE TEXT");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE users ALTER COLUMN address_line2 TYPE TEXT");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE partner_applications ALTER COLUMN address TYPE TEXT");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE partner_applications ALTER COLUMN business_details TYPE TEXT");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE partner_applications ALTER COLUMN photo_url TYPE TEXT");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE partner_applications ALTER COLUMN aadhaar_url TYPE TEXT");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE partner_applications ALTER COLUMN license_url TYPE TEXT");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE partner_applications ALTER COLUMN rc_url TYPE TEXT");
        } catch (Exception ignored) {}

        // Seed default super admin user (Tharun Ravi)
        userRepository.findByEmail("tharunravi1305@gmail.com").ifPresentOrElse(
            u -> {
                u.setPassword(passwordEncoder.encode("password123"));
                if (u.getLoginCount() == null) u.setLoginCount(0);
                if (u.getFailedLoginAttempts() == null) u.setFailedLoginAttempts(0);
                userRepository.save(u);
            },
            () -> {
                UserEntity superAdmin = UserEntity.builder()
                        .name("Tharun Ravi")
                        .firstName("Tharun")
                        .lastName("Ravi")
                        .username("tharun.ravi")
                        .email("tharunravi1305@gmail.com")
                        .mobile("9876543210")
                        .password(passwordEncoder.encode("password123"))
                        .role(UserRole.SUPER_ADMIN)
                        .status(UserStatus.ACTIVE)
                        .department("IT")
                        .designation("Chief Technology Officer")
                        .loginCount(0)
                        .failedLoginAttempts(0)
                        .build();
                userRepository.save(superAdmin);
            }
        );

        // Seed default admin user (admin@aazhyorin.com)
        userRepository.findByEmail("admin@aazhyorin.com").ifPresentOrElse(
            u -> {
                u.setPassword(passwordEncoder.encode("password123"));
                if (u.getLoginCount() == null) u.setLoginCount(0);
                if (u.getFailedLoginAttempts() == null) u.setFailedLoginAttempts(0);
                userRepository.save(u);
            },
            () -> {
                UserEntity admin = UserEntity.builder()
                        .name("Sarah Jenkins")
                        .firstName("Sarah")
                        .lastName("Jenkins")
                        .username("admin")
                        .email("admin@aazhyorin.com")
                        .mobile("9000011111")
                        .password(passwordEncoder.encode("password123"))
                        .role(UserRole.ADMIN)
                        .status(UserStatus.ACTIVE)
                        .department("Administration")
                        .designation("System Administrator")
                        .loginCount(0)
                        .failedLoginAttempts(0)
                        .build();
                userRepository.save(admin);
            }
        );
        // Seed default staff user (staff@aazhyorin.com)
        userRepository.findByEmail("staff@aazhyorin.com").ifPresentOrElse(
            u -> {
                u.setPassword(passwordEncoder.encode("password123"));
                if (u.getLoginCount() == null) u.setLoginCount(0);
                if (u.getFailedLoginAttempts() == null) u.setFailedLoginAttempts(0);
                userRepository.save(u);
            },
            () -> {
                UserEntity staff = UserEntity.builder()
                        .name("Alex Rivera")
                        .firstName("Alex")
                        .lastName("Rivera")
                        .username("staff")
                        .email("staff@aazhyorin.com")
                        .mobile("9000022222")
                        .password(passwordEncoder.encode("password123"))
                        .role(UserRole.STAFF)
                        .status(UserStatus.ACTIVE)
                        .department("Operations")
                        .designation("Field Operations Staff")
                        .loginCount(0)
                        .failedLoginAttempts(0)
                        .build();
                userRepository.save(staff);
            }
        );
    }
}

