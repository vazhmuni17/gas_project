package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.DriverEntity;
import com.aazhyorin.backend.enums.DriverStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<DriverEntity, String> {
    Optional<DriverEntity> findByEmail(String email);
    Optional<DriverEntity> findByPhone(String phone);
    Optional<DriverEntity> findByLicenseNumber(String licenseNumber);
    List<DriverEntity> findByStatus(DriverStatus status);
}
