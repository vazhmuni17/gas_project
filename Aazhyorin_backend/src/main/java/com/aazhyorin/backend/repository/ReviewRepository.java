package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.ReviewEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<ReviewEntity, String> {
    List<ReviewEntity> findByCustomerId(String customerId);
    List<ReviewEntity> findByStatus(String status);
    List<ReviewEntity> findByStatusIn(List<String> statuses);
    List<ReviewEntity> findAllByOrderByCreatedAtDesc();
}
