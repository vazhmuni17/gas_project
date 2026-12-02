package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.TransactionEntity;
import com.aazhyorin.backend.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public List<TransactionEntity> getAllTransactions() {
        return transactionRepository.findAll();
    }

    public List<TransactionEntity> getTransactionsByCustomer(String customerId) {
        return transactionRepository.findByCustomerId(customerId);
    }

    public TransactionEntity createTransaction(TransactionEntity transaction) {
        if (transaction.getTransactionNumber() == null || transaction.getTransactionNumber().isBlank()) {
            transaction.setTransactionNumber("TXN-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
        }
        return transactionRepository.save(transaction);
    }
}
