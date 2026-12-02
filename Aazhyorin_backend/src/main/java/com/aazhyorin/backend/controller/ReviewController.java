package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.ReviewEntity;
import com.aazhyorin.backend.repository.ReviewRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Customer review moderation and analytics endpoints")
public class ReviewController {

    private final ReviewRepository reviewRepository;

    @GetMapping
    @Operation(summary = "Get all reviews ordered by newest first")
    public ResponseEntity<ApiResponse<List<ReviewEntity>>> getAll() {
        List<ReviewEntity> reviews = reviewRepository.findAllByOrderByCreatedAtDesc();
        return ResponseEntity.ok(ApiResponse.success("Reviews retrieved", reviews));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get review by ID")
    public ResponseEntity<ApiResponse<ReviewEntity>> getById(@PathVariable String id) {
        return reviewRepository.findById(id)
                .map(r -> ResponseEntity.ok(ApiResponse.success("Review found", r)))
                .orElse(ResponseEntity.notFound().<ApiResponse<ReviewEntity>>build());
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update review (status, sentiment, etc.)")
    public ResponseEntity<ApiResponse<ReviewEntity>> update(
            @PathVariable String id, @RequestBody ReviewEntity updated) {
        return reviewRepository.findById(id).map(existing -> {
            if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
            if (updated.getSentiment() != null) existing.setSentiment(updated.getSentiment());
            if (updated.getAdminReply() != null) existing.setAdminReply(updated.getAdminReply());
            if (updated.getVerified() != null) existing.setVerified(updated.getVerified());
            ReviewEntity saved = reviewRepository.save(existing);
            return ResponseEntity.ok(ApiResponse.success("Review updated", saved));
        }).orElse(ResponseEntity.notFound().<ApiResponse<ReviewEntity>>build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a review")
    public ResponseEntity<ApiResponse<String>> delete(@PathVariable String id) {
        reviewRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Review deleted", id));
    }

    @PostMapping
    @Operation(summary = "Submit a new customer review")
    public ResponseEntity<ApiResponse<ReviewEntity>> create(@RequestBody ReviewEntity review) {
        if (review.getStatus() == null) {
            review.setStatus("Pending");
        }
        if (review.getVerified() == null) {
            review.setVerified(false);
        }
        if (review.getSource() == null || review.getSource().isBlank() || review.getSource().equals("UNKNOWN")) {
            if (review.getPlatform() != null && !review.getPlatform().isBlank()) {
                if (review.getPlatform().equalsIgnoreCase("Mobile App") || review.getPlatform().equalsIgnoreCase("App")) {
                    review.setSource("MOBILE_APP");
                } else {
                    review.setSource("WEBSITE");
                }
            } else {
                review.setSource("WEBSITE");
            }
        } else {
            String src = review.getSource().trim();
            if (src.equalsIgnoreCase("Website") || src.equalsIgnoreCase("WEBSITE") || src.equalsIgnoreCase("Web")) {
                review.setSource("WEBSITE");
            } else if (src.equalsIgnoreCase("Mobile App") || src.equalsIgnoreCase("MOBILE_APP") || src.equalsIgnoreCase("App")) {
                review.setSource("MOBILE_APP");
            } else {
                review.setSource(src.toUpperCase());
            }
        }
        if (review.getPlatform() == null || review.getPlatform().isBlank()) {
            review.setPlatform(review.getSource().equals("MOBILE_APP") ? "Mobile App" : "Web");
        }
        ReviewEntity saved = reviewRepository.save(review);
        return ResponseEntity.ok(ApiResponse.success("Review submitted", saved));
    }

    @GetMapping("/public")
    @Operation(summary = "Get public customer reviews")
    public ResponseEntity<ApiResponse<List<ReviewEntity>>> getPublic() {
        List<ReviewEntity> reviews = reviewRepository.findByStatusIn(List.of("Published", "Approved"));
        return ResponseEntity.ok(ApiResponse.success("Public reviews retrieved", reviews));
    }

    @PostMapping("/{id}/reply")
    @Operation(summary = "Submit admin reply to a review")
    public ResponseEntity<ApiResponse<ReviewEntity>> reply(
            @PathVariable String id, @RequestBody Map<String, String> body) {
        return reviewRepository.findById(id).map(review -> {
            review.setAdminReply(body.get("reply"));
            review.setRepliedAt(LocalDateTime.now());
            ReviewEntity saved = reviewRepository.save(review);
            return ResponseEntity.ok(ApiResponse.success("Reply submitted", saved));
        }).orElse(ResponseEntity.notFound().<ApiResponse<ReviewEntity>>build());
    }
}
