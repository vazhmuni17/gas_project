package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.BlogPostEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BlogPostRepository extends JpaRepository<BlogPostEntity, String> {
    List<BlogPostEntity> findByStatusOrderByCreatedAtDesc(String status);
}
