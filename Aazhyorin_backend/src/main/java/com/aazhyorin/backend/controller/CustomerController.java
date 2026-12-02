package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.CustomerEntity;
import com.aazhyorin.backend.enums.CustomerType;
import com.aazhyorin.backend.enums.UserStatus;
import com.aazhyorin.backend.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/customers")
@RequiredArgsConstructor
@Tag(name = "Customers", description = "Endpoints for managing domestic and commercial customers")
public class CustomerController {

    private final CustomerService customerService;

    @GetMapping
    @Operation(summary = "Get all customers")
    public ResponseEntity<ApiResponse<List<CustomerEntity>>> getAllCustomers(
            @RequestParam(required = false) CustomerType type) {
        List<CustomerEntity> list = (type != null) 
                ? customerService.getCustomersByType(type)
                : customerService.getAllCustomers();
        return ResponseEntity.ok(ApiResponse.success("Customers retrieved successfully", list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get customer details by ID")
    public ResponseEntity<ApiResponse<CustomerEntity>> getCustomerById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Customer retrieved successfully", customerService.getCustomerById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new customer")
    public ResponseEntity<ApiResponse<CustomerEntity>> createCustomer(@RequestBody CustomerEntity customer) {
        return ResponseEntity.ok(ApiResponse.success("Customer created successfully", customerService.createCustomer(customer)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update customer details")
    public ResponseEntity<ApiResponse<CustomerEntity>> updateCustomer(@PathVariable String id, @RequestBody CustomerEntity customer) {
        return ResponseEntity.ok(ApiResponse.success("Customer updated successfully", customerService.updateCustomer(id, customer)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER')")
    @Operation(summary = "Update customer account status")
    public ResponseEntity<ApiResponse<Void>> updateStatus(@PathVariable String id, @RequestParam UserStatus status) {
        customerService.updateStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Customer status updated", null));
    }
}
