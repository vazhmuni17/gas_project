package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.ConnectionApplicationEntity;
import com.aazhyorin.backend.enums.ConnectionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConnectionApplicationRepository extends JpaRepository<ConnectionApplicationEntity, String> {
    Optional<ConnectionApplicationEntity> findByApplicationNumber(String applicationNumber);
    List<ConnectionApplicationEntity> findByEmail(String email);
    List<ConnectionApplicationEntity> findByStatus(ConnectionStatus status);
}
