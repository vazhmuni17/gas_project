package com.aazhyorin.backend.controller;

import com.aazhyorin.backend.dto.ApiResponse;
import com.aazhyorin.backend.entity.BlogPostEntity;
import com.aazhyorin.backend.entity.FaqEntity;
import com.aazhyorin.backend.entity.PromotionEntity;
import com.aazhyorin.backend.service.CmsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cms")
@RequiredArgsConstructor
@Tag(name = "Content Management System (CMS)", description = "Public & Admin endpoints for FAQs, Promotions, and Blog Content")
public class CmsController {

    private final CmsService cmsService;

    // FAQs
    @GetMapping("/faqs")
    @Operation(summary = "Get active FAQs")
    public ResponseEntity<ApiResponse<List<FaqEntity>>> getFaqs() {
        return ResponseEntity.ok(ApiResponse.success("FAQs retrieved", cmsService.getActiveFaqs()));
    }

    @PostMapping("/faqs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'WEBSITE_CONTENT_MANAGER')")
    @Operation(summary = "Create FAQ entry")
    public ResponseEntity<ApiResponse<FaqEntity>> createFaq(@RequestBody FaqEntity faq) {
        return ResponseEntity.ok(ApiResponse.success("FAQ created", cmsService.createFaq(faq)));
    }

    // Promotions
    @GetMapping("/promotions")
    @Operation(summary = "Get active promotions & coupon offers")
    public ResponseEntity<ApiResponse<List<PromotionEntity>>> getPromotions() {
        return ResponseEntity.ok(ApiResponse.success("Promotions retrieved", cmsService.getActivePromotions()));
    }

    @PostMapping("/promotions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MARKETING')")
    @Operation(summary = "Create promotion offer")
    public ResponseEntity<ApiResponse<PromotionEntity>> createPromotion(@RequestBody PromotionEntity promotion) {
        return ResponseEntity.ok(ApiResponse.success("Promotion created", cmsService.createPromotion(promotion)));
    }

    // Blogs
    @GetMapping("/blogs")
    @Operation(summary = "Get published blog posts")
    public ResponseEntity<ApiResponse<List<BlogPostEntity>>> getBlogs() {
        return ResponseEntity.ok(ApiResponse.success("Blog posts retrieved", cmsService.getPublishedBlogs()));
    }

    @PostMapping("/blogs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'WEBSITE_CONTENT_MANAGER')")
    @Operation(summary = "Create blog post")
    public ResponseEntity<ApiResponse<BlogPostEntity>> createBlog(@RequestBody BlogPostEntity blogPost) {
        return ResponseEntity.ok(ApiResponse.success("Blog post created", cmsService.createBlogPost(blogPost)));
    }

    // App Onboarding Screens (App CMS)
    @GetMapping("/onboarding")
    @Operation(summary = "Get app onboarding slides")
    public ResponseEntity<ApiResponse<List<com.aazhyorin.backend.entity.OnboardingSlideEntity>>> getOnboardingSlides() {
        return ResponseEntity.ok(ApiResponse.success("Onboarding slides retrieved", cmsService.getOnboardingSlides()));
    }

    @PostMapping("/onboarding")
    @Operation(summary = "Save & publish app onboarding slides")
    public ResponseEntity<ApiResponse<List<com.aazhyorin.backend.entity.OnboardingSlideEntity>>> saveOnboardingSlides(
            @RequestBody List<com.aazhyorin.backend.entity.OnboardingSlideEntity> slides) {
        return ResponseEntity.ok(ApiResponse.success("Onboarding slides saved successfully", cmsService.saveOnboardingSlides(slides)));
    }

    // App Splash Branding (App CMS)
    @GetMapping("/app-branding")
    @Operation(summary = "Get app splash screen logo & branding settings")
    public ResponseEntity<ApiResponse<com.aazhyorin.backend.entity.AppBrandingEntity>> getAppBranding() {
        return ResponseEntity.ok(ApiResponse.success("App branding retrieved", cmsService.getAppBranding()));
    }

    @PostMapping("/app-branding")
    @Operation(summary = "Save & publish app splash screen logo & branding settings")
    public ResponseEntity<ApiResponse<com.aazhyorin.backend.entity.AppBrandingEntity>> saveAppBranding(
            @RequestBody com.aazhyorin.backend.entity.AppBrandingEntity branding) {
        return ResponseEntity.ok(ApiResponse.success("App branding saved successfully", cmsService.saveAppBranding(branding)));
    }
}
