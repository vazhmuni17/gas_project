package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.CustomerEntity;
import com.aazhyorin.backend.enums.CustomerType;
import com.aazhyorin.backend.enums.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<CustomerEntity, String> {
    Optional<CustomerEntity> findByEmail(String email);
    Optional<CustomerEntity> findByPhone(String phone);
    Optional<CustomerEntity> findByReferralCode(String referralCode);
    Boolean existsByEmail(String email);
    Boolean existsByPhone(String phone);
    List<CustomerEntity> findByCustomerType(CustomerType customerType);
    List<CustomerEntity> findByStatus(UserStatus status);
}
