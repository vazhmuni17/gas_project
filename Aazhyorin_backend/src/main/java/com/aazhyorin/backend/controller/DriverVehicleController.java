package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.DriverEntity;
import com.aazhyorin.backend.entity.VehicleEntity;
import com.aazhyorin.backend.enums.DriverStatus;
import com.aazhyorin.backend.enums.VehicleStatus;
import com.aazhyorin.backend.service.DriverVehicleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Logistics & Fleet", description = "Endpoints for driver fleet management and vehicle tracking")
public class DriverVehicleController {

    private final DriverVehicleService driverVehicleService;

    @GetMapping("/drivers")
    @Operation(summary = "Get all drivers")
    public ResponseEntity<ApiResponse<List<DriverEntity>>> getAllDrivers() {
        return ResponseEntity.ok(ApiResponse.success("Drivers retrieved", driverVehicleService.getAllDrivers()));
    }

    @PostMapping("/drivers")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER')")
    @Operation(summary = "Add a new driver")
    public ResponseEntity<ApiResponse<DriverEntity>> createDriver(@RequestBody DriverEntity driver) {
        return ResponseEntity.ok(ApiResponse.success("Driver created", driverVehicleService.createDriver(driver)));
    }

    @PatchMapping("/drivers/{id}/status")
    @Operation(summary = "Update driver status")
    public ResponseEntity<ApiResponse<DriverEntity>> updateDriverStatus(@PathVariable String id, @RequestParam DriverStatus status) {
        return ResponseEntity.ok(ApiResponse.success("Driver status updated", driverVehicleService.updateDriverStatus(id, status)));
    }

    @PutMapping("/drivers/{id}")
    @Operation(summary = "Update driver details")
    public ResponseEntity<ApiResponse<DriverEntity>> updateDriver(@PathVariable String id, @RequestBody DriverEntity updates) {
        return ResponseEntity.ok(ApiResponse.success("Driver updated", driverVehicleService.updateDriver(id, updates)));
    }

    @DeleteMapping("/drivers/{id}")
    @Operation(summary = "Delete driver")
    public ResponseEntity<ApiResponse<Void>> deleteDriver(@PathVariable String id) {
        driverVehicleService.deleteDriver(id);
        return ResponseEntity.ok(ApiResponse.success("Driver deleted", null));
    }

    @GetMapping("/vehicles")
    @Operation(summary = "Get all fleet vehicles")
    public ResponseEntity<ApiResponse<List<VehicleEntity>>> getAllVehicles() {
        return ResponseEntity.ok(ApiResponse.success("Vehicles retrieved", driverVehicleService.getAllVehicles()));
    }

    @PostMapping("/vehicles")
    @Operation(summary = "Add a new vehicle to fleet")
    public ResponseEntity<ApiResponse<VehicleEntity>> createVehicle(@RequestBody VehicleEntity vehicle) {
        return ResponseEntity.ok(ApiResponse.success("Vehicle created", driverVehicleService.createVehicle(vehicle)));
    }

    @PutMapping("/vehicles/{id}")
    @Operation(summary = "Update vehicle details")
    public ResponseEntity<ApiResponse<VehicleEntity>> updateVehicle(@PathVariable String id, @RequestBody VehicleEntity vehicle) {
        return ResponseEntity.ok(ApiResponse.success("Vehicle updated", driverVehicleService.updateVehicle(id, vehicle)));
    }

    @DeleteMapping("/vehicles/{id}")
    @Operation(summary = "Delete vehicle from fleet")
    public ResponseEntity<ApiResponse<Void>> deleteVehicle(@PathVariable String id) {
        driverVehicleService.deleteVehicle(id);
        return ResponseEntity.ok(ApiResponse.success("Vehicle deleted", null));
    }

    @PatchMapping("/vehicles/{id}/status")
    @Operation(summary = "Update vehicle status")
    public ResponseEntity<ApiResponse<VehicleEntity>> updateVehicleStatus(@PathVariable String id, @RequestParam VehicleStatus status) {
        return ResponseEntity.ok(ApiResponse.success("Vehicle status updated", driverVehicleService.updateVehicleStatus(id, status)));
    }
}
