package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.VehicleEntity;
import com.aazhyorin.backend.enums.VehicleStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VehicleRepository extends JpaRepository<VehicleEntity, String> {
    Optional<VehicleEntity> findByPlateNumber(String plateNumber);
    List<VehicleEntity> findByStatus(VehicleStatus status);
}
