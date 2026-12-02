package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.dto.FinancialSummaryDto;
import com.aazhyorin.backend.service.FinancialService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/financials")
@RequiredArgsConstructor
@Tag(name = "Financial & Accounts Analytics", description = "Realtime financial transaction management, account balances, and period aggregations")
public class FinancialController {

    private final FinancialService financialService;

    @GetMapping("/summary")
    @Operation(summary = "Get consolidated financial data, account balances, time period aggregations, and crossover transfers")
    public ResponseEntity<ApiResponse<FinancialSummaryDto>> getSummary() {
        FinancialSummaryDto summary = financialService.getFinancialSummary();
        return ResponseEntity.ok(ApiResponse.success("Consolidated financial summary retrieved successfully", summary));
    }
}
