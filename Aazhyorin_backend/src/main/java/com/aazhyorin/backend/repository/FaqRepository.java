package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.FaqEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FaqRepository extends JpaRepository<FaqEntity, String> {
    List<FaqEntity> findByActiveTrueOrderBySortOrderAsc();
    List<FaqEntity> findByCategory(String category);
}
