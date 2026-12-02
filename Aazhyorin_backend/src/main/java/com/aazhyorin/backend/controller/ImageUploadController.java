package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/upload")
@Tag(name = "Image Upload", description = "Upload images for products, branding etc.")
@Slf4j
public class ImageUploadController {

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @Value("${app.base-url:http://localhost:8082}")
    private String baseUrl;

    @PostMapping("/image")
    @Operation(summary = "Upload an image file. Returns the public URL to store as imageUrl.")
    public ResponseEntity<ApiResponse<String>> uploadImage(
            @RequestParam("file") MultipartFile file) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("No file provided"));
        }

        // Validate content type or filename extension
        String contentType = file.getContentType();
        String originalFilename = file.getOriginalFilename();
        boolean isImageByContentType = contentType != null && contentType.startsWith("image/");
        boolean isImageByExtension = originalFilename != null &&
                originalFilename.toLowerCase().matches(".*\\.(jpg|jpeg|png|webp|gif|bmp|svg|heic|heif)$");

        if (!isImageByContentType && !isImageByExtension) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Only image files are allowed"));
        }

        try {
            // Create upload directory if not exists
            Path uploadPath = Paths.get(uploadDir).toAbsolutePath();
            Files.createDirectories(uploadPath);

            // Generate unique filename preserving extension
            String extension = (originalFilename != null && originalFilename.contains("."))
                    ? originalFilename.substring(originalFilename.lastIndexOf('.'))
                    : ".jpg";
            String filename = UUID.randomUUID().toString() + extension;

            // Save file
            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            String fileUrl = baseUrl + "/api/v1/upload/files/" + filename;
            log.info("Image uploaded: {}", fileUrl);

            return ResponseEntity.ok(ApiResponse.success("Image uploaded successfully", fileUrl));

        } catch (IOException e) {
            log.error("Failed to upload image", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Failed to save image: " + e.getMessage()));
        }
    }

    @GetMapping("/files/{filename:.+}")
    @Operation(summary = "Serve an uploaded image file by filename")
    public ResponseEntity<org.springframework.core.io.Resource> serveFile(
            @PathVariable String filename) {
        try {
            Path filePath = Paths.get(uploadDir).toAbsolutePath().resolve(filename);
            org.springframework.core.io.Resource resource =
                    new org.springframework.core.io.UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }

            // Detect content type
            String contentType = "application/octet-stream";
            try {
                contentType = Files.probeContentType(filePath);
                if (contentType == null) contentType = "application/octet-stream";
            } catch (IOException ignored) {}

            return ResponseEntity.ok()
                    .header("Content-Type", contentType)
                    .header("Cache-Control", "max-age=86400")
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
