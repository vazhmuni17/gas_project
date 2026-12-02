package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.AppBrandingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AppBrandingRepository extends JpaRepository<AppBrandingEntity, String> {
}
