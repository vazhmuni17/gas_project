package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.SupportTicketEntity;
import com.aazhyorin.backend.enums.TicketStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupportTicketRepository extends JpaRepository<SupportTicketEntity, String> {
    Optional<SupportTicketEntity> findByTicketNumber(String ticketNumber);
    List<SupportTicketEntity> findByCustomerId(String customerId);
    List<SupportTicketEntity> findByEmail(String email);
    List<SupportTicketEntity> findByPhone(String phone);
    List<SupportTicketEntity> findByCustomerIdOrEmail(String customerId, String email);
    List<SupportTicketEntity> findByCustomerIdOrEmailOrPhone(String customerId, String email, String phone);
    List<SupportTicketEntity> findByStatus(TicketStatus status);
}
