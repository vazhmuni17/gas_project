package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.PickupRequestEntity;
import com.aazhyorin.backend.enums.PickupStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PickupRequestRepository extends JpaRepository<PickupRequestEntity, String> {
    Optional<PickupRequestEntity> findByPickupNumber(String pickupNumber);
    List<PickupRequestEntity> findByCustomerId(String customerId);
    List<PickupRequestEntity> findByStatus(PickupStatus status);
}
