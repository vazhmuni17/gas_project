package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.dto.ResetPasswordRequest;
import com.aazhyorin.backend.dto.UpdateUserRequest;
import com.aazhyorin.backend.entity.UserEntity;
import com.aazhyorin.backend.security.UserPrincipal;
import com.aazhyorin.backend.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "Endpoints for managing administrative user profiles")
public class UserController {

    private final UserService userService;

    @GetMapping
    @Operation(summary = "Get all administrative users")
    public ResponseEntity<ApiResponse<java.util.List<UserEntity>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", userService.getAllUsers()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get user by ID")
    public ResponseEntity<ApiResponse<UserEntity>> getUserById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", userService.getUserById(id)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update user profile details")
    public ResponseEntity<ApiResponse<UserEntity>> updateUser(
            @PathVariable String id,
            @Valid @RequestBody UpdateUserRequest request) {
        UserEntity updated = userService.updateUser(id, request);
        return ResponseEntity.ok(ApiResponse.success("User profile updated successfully", updated));
    }

    @PatchMapping("/{id}/reset-password")
    @Operation(summary = "Reset user password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @PathVariable String id,
            @Valid @RequestBody ResetPasswordRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (!userPrincipal.getId().equals(id)) {
            return ResponseEntity.status(403).body(ApiResponse.error("You are not authorized to change this password."));
        }
        userService.resetPassword(id, request);
        return ResponseEntity.ok(ApiResponse.success("Password reset successfully", null));
    }
}
