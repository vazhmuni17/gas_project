package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.ServiceEngineerEntity;
import com.aazhyorin.backend.repository.ServiceEngineerRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/service-engineers")
@RequiredArgsConstructor
@Tag(name = "Service Engineers", description = "Manage field technicians and service engineers")
public class ServiceEngineerController {

    private final ServiceEngineerRepository engineerRepository;

    @GetMapping
    @Operation(summary = "Get all service engineers")
    public ResponseEntity<ApiResponse<List<ServiceEngineerEntity>>> getAll(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String zone) {
        List<ServiceEngineerEntity> list;
        if (status != null) {
            list = engineerRepository.findByStatus(status);
        } else if (zone != null) {
            list = engineerRepository.findByZone(zone);
        } else {
            list = engineerRepository.findAllByOrderByNameAsc();
        }
        return ResponseEntity.ok(ApiResponse.success("Service engineers retrieved", list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get service engineer by ID")
    public ResponseEntity<ApiResponse<ServiceEngineerEntity>> getById(@PathVariable String id) {
        return engineerRepository.findById(id)
                .map(e -> ResponseEntity.ok(ApiResponse.success("Engineer found", e)))
                .orElse(ResponseEntity.notFound().<ApiResponse<ServiceEngineerEntity>>build());
    }

    @PostMapping
    @Operation(summary = "Create a new service engineer")
    public ResponseEntity<ApiResponse<ServiceEngineerEntity>> create(@RequestBody ServiceEngineerEntity engineer) {
        ServiceEngineerEntity saved = engineerRepository.save(engineer);
        return ResponseEntity.ok(ApiResponse.success("Service engineer created", saved));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update service engineer details")
    public ResponseEntity<ApiResponse<ServiceEngineerEntity>> update(
            @PathVariable String id, @RequestBody ServiceEngineerEntity updated) {
        return engineerRepository.findById(id).map(existing -> {
            if (updated.getName() != null) existing.setName(updated.getName());
            if (updated.getPhone() != null) existing.setPhone(updated.getPhone());
            if (updated.getEmail() != null) existing.setEmail(updated.getEmail());
            if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
            if (updated.getSpecialty() != null) existing.setSpecialty(updated.getSpecialty());
            if (updated.getZone() != null) existing.setZone(updated.getZone());
            if (updated.getRating() != null) existing.setRating(updated.getRating());
            ServiceEngineerEntity saved = engineerRepository.save(existing);
            return ResponseEntity.ok(ApiResponse.success("Engineer updated", saved));
        }).orElse(ResponseEntity.notFound().<ApiResponse<ServiceEngineerEntity>>build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a service engineer")
    public ResponseEntity<ApiResponse<String>> delete(@PathVariable String id) {
        engineerRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Engineer deleted", id));
    }
}
