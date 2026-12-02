package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.ServiceAreaEntity;
import com.aazhyorin.backend.service.ServiceAreaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/service-areas")
@RequiredArgsConstructor
@Tag(name = "Service Areas", description = "Endpoints for managing service coverage areas")
public class ServiceAreaController {

    private final ServiceAreaService serviceAreaService;

    @GetMapping
    @Operation(summary = "Get all service areas")
    public ResponseEntity<ApiResponse<List<ServiceAreaEntity>>> getAllServiceAreas() {
        return ResponseEntity.ok(ApiResponse.success("Service areas retrieved successfully", serviceAreaService.getAllServiceAreas()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get service area details by ID")
    public ResponseEntity<ApiResponse<ServiceAreaEntity>> getServiceAreaById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Service area retrieved successfully", serviceAreaService.getServiceAreaById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new service area")
    public ResponseEntity<ApiResponse<ServiceAreaEntity>> createServiceArea(@RequestBody ServiceAreaEntity area) {
        return ResponseEntity.ok(ApiResponse.success("Service area created successfully", serviceAreaService.createServiceArea(area)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update service area details")
    public ResponseEntity<ApiResponse<ServiceAreaEntity>> updateServiceArea(@PathVariable String id, @RequestBody ServiceAreaEntity area) {
        return ResponseEntity.ok(ApiResponse.success("Service area updated successfully", serviceAreaService.updateServiceArea(id, area)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete service area")
    public ResponseEntity<ApiResponse<Void>> deleteServiceArea(@PathVariable String id) {
        serviceAreaService.deleteServiceArea(id);
        return ResponseEntity.ok(ApiResponse.success("Service area deleted successfully", null));
    }
}