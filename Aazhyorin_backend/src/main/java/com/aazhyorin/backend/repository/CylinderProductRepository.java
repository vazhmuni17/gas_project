package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.CylinderProductEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CylinderProductRepository extends JpaRepository<CylinderProductEntity, String> {
    Optional<CylinderProductEntity> findBySize(String size);
}
