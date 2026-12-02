package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.TransactionEntity;
import com.aazhyorin.backend.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
@Tag(name = "Transactions & Financials", description = "Endpoints for payment transaction records and invoice history")
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    @Operation(summary = "Get all financial transactions")
    public ResponseEntity<ApiResponse<List<TransactionEntity>>> getAll(
            @RequestParam(required = false) String customerId) {
        List<TransactionEntity> list = (customerId != null)
                ? transactionService.getTransactionsByCustomer(customerId)
                : transactionService.getAllTransactions();
        return ResponseEntity.ok(ApiResponse.success("Transactions retrieved", list));
    }

    @PostMapping
    @Operation(summary = "Record a new payment transaction")
    public ResponseEntity<ApiResponse<TransactionEntity>> create(@RequestBody TransactionEntity transaction) {
        return ResponseEntity.ok(ApiResponse.success("Transaction recorded", transactionService.createTransaction(transaction)));
    }
}
