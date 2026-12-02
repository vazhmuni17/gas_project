package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.PromotionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PromotionRepository extends JpaRepository<PromotionEntity, String> {
    Optional<PromotionEntity> findByCouponCode(String couponCode);
    List<PromotionEntity> findByStatus(String status);
}
