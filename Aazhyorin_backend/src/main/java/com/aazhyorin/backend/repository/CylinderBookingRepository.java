package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.CylinderBookingEntity;
import com.aazhyorin.backend.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CylinderBookingRepository extends JpaRepository<CylinderBookingEntity, String> {
    Optional<CylinderBookingEntity> findByBookingNumber(String bookingNumber);
    List<CylinderBookingEntity> findByCustomerId(String customerId);
    List<CylinderBookingEntity> findByStatus(BookingStatus status);
}
