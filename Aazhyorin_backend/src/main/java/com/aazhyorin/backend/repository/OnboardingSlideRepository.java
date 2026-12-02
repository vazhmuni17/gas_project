package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.OnboardingSlideEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OnboardingSlideRepository extends JpaRepository<OnboardingSlideEntity, String> {
    List<OnboardingSlideEntity> findByOrderBySlideOrderAsc();
}
