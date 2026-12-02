package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.CylinderProductEntity;
import com.aazhyorin.backend.service.CylinderProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cylinders")
@RequiredArgsConstructor
@Tag(name = "Cylinder Product Catalog", description = "Public & Admin endpoints for cylinder products and pricing")
public class CylinderProductController {

    private final CylinderProductService productService;

    @GetMapping
    @Operation(summary = "Get all cylinder products in catalog")
    public ResponseEntity<ApiResponse<List<CylinderProductEntity>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success("Cylinder products retrieved", productService.getAllProducts()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get cylinder product by ID")
    public ResponseEntity<ApiResponse<CylinderProductEntity>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Cylinder product retrieved", productService.getProductById(id)));
    }

    @PostMapping
    @Operation(summary = "Create or update cylinder product (Admin)")
    public ResponseEntity<ApiResponse<CylinderProductEntity>> save(@RequestBody CylinderProductEntity product) {
        return ResponseEntity.ok(ApiResponse.success("Cylinder product saved successfully", productService.saveProduct(product)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update cylinder product (Admin)")
    public ResponseEntity<ApiResponse<CylinderProductEntity>> update(@PathVariable String id, @RequestBody CylinderProductEntity product) {
        product.setId(id);
        return ResponseEntity.ok(ApiResponse.success("Cylinder product updated successfully", productService.saveProduct(product)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete cylinder product (Admin)")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.success("Cylinder product deleted successfully", null));
    }
}
