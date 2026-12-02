package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.ServiceEngineerEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceEngineerRepository extends JpaRepository<ServiceEngineerEntity, String> {
    List<ServiceEngineerEntity> findByStatus(String status);
    List<ServiceEngineerEntity> findByZone(String zone);
    List<ServiceEngineerEntity> findAllByOrderByNameAsc();
}
