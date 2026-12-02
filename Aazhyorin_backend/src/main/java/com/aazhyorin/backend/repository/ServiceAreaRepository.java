package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.ServiceAreaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ServiceAreaRepository extends JpaRepository<ServiceAreaEntity, String> {
    List<ServiceAreaEntity> findByStatus(String status);
    Optional<ServiceAreaEntity> findByName(String name);
}
