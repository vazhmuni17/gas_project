package com.aazhyorin.backend.repository;

import com.aazhyorin.backend.entity.TransactionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<TransactionEntity, String> {

    Optional<TransactionEntity> findByTransactionNumber(String transactionNumber);

    List<TransactionEntity> findByCustomerId(String customerId);

    boolean existsByReferenceId(String referenceId);

    List<TransactionEntity> findTop20ByOrderByTimestampDesc();

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM TransactionEntity t WHERE t.timestamp >= :startTime AND t.timestamp <= :endTime")
    BigDecimal sumAmountBetween(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM TransactionEntity t WHERE t.type = :type AND t.timestamp >= :startTime AND t.timestamp <= :endTime")
    BigDecimal sumAmountByTypeAndBetween(@Param("type") String type, @Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM TransactionEntity t WHERE t.type = :type")
    BigDecimal sumAmountByType(@Param("type") String type);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM TransactionEntity t WHERE t.targetAccount = :accountCode")
    BigDecimal sumInflowForAccount(@Param("accountCode") String accountCode);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM TransactionEntity t WHERE t.sourceAccount = :accountCode")
    BigDecimal sumOutflowForAccount(@Param("accountCode") String accountCode);

    @Query("SELECT COUNT(t) FROM TransactionEntity t WHERE t.timestamp >= :startTime AND t.timestamp <= :endTime")
    long countBetween(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    @Query("SELECT t.sourceAccount, t.targetAccount, t.type, SUM(t.amount), COUNT(t) FROM TransactionEntity t WHERE t.sourceAccount IS NOT NULL AND t.targetAccount IS NOT NULL GROUP BY t.sourceAccount, t.targetAccount, t.type")
    List<Object[]> findCrossoverTransfers();
}
