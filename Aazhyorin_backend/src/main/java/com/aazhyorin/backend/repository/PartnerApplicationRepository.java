package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.PartnerApplicationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PartnerApplicationRepository extends JpaRepository<PartnerApplicationEntity, String> {
    List<PartnerApplicationEntity> findByStatus(String status);
    List<PartnerApplicationEntity> findBySource(String source);
    java.util.Optional<PartnerApplicationEntity> findFirstByMobileNumberOrderByCreatedAtDesc(String mobileNumber);
    java.util.Optional<PartnerApplicationEntity> findFirstByEmailOrderByCreatedAtDesc(String email);
}
