package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.CylinderInventoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CylinderInventoryRepository extends JpaRepository<CylinderInventoryEntity, String> {
    Optional<CylinderInventoryEntity> findByCylinderId(String cylinderId);
    List<CylinderInventoryEntity> findByStatus(String status);
}
