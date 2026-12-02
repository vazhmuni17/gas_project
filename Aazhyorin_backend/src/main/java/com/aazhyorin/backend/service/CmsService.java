package com.aazhyorin.backend.service;

import com.aazhyorin.backend.entity.BlogPostEntity;
import com.aazhyorin.backend.entity.FaqEntity;
import com.aazhyorin.backend.entity.OnboardingSlideEntity;
import com.aazhyorin.backend.entity.PromotionEntity;
import com.aazhyorin.backend.repository.BlogPostRepository;
import com.aazhyorin.backend.repository.FaqRepository;
import com.aazhyorin.backend.repository.OnboardingSlideRepository;
import com.aazhyorin.backend.repository.PromotionRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class CmsService {

    private final FaqRepository faqRepository;
    private final PromotionRepository promotionRepository;
    private final BlogPostRepository blogPostRepository;
    private final OnboardingSlideRepository onboardingSlideRepository;
    private final com.aazhyorin.backend.repository.AppBrandingRepository appBrandingRepository;

    public CmsService(FaqRepository faqRepository,
                      PromotionRepository promotionRepository,
                      BlogPostRepository blogPostRepository,
                      OnboardingSlideRepository onboardingSlideRepository,
                      com.aazhyorin.backend.repository.AppBrandingRepository appBrandingRepository) {
        this.faqRepository = faqRepository;
        this.promotionRepository = promotionRepository;
        this.blogPostRepository = blogPostRepository;
        this.onboardingSlideRepository = onboardingSlideRepository;
        this.appBrandingRepository = appBrandingRepository;
    }

    // FAQs
    @Cacheable(value = "faqs")
    public List<FaqEntity> getActiveFaqs() {
        return faqRepository.findByActiveTrueOrderBySortOrderAsc();
    }

    @Transactional
    @CacheEvict(value = "faqs", allEntries = true)
    public FaqEntity createFaq(FaqEntity faq) {
        return faqRepository.save(faq);
    }

    // Promotions
    @Cacheable(value = "promotions")
    public List<PromotionEntity> getActivePromotions() {
        return promotionRepository.findAll();
    }

    @Transactional
    @CacheEvict(value = "promotions", allEntries = true)
    public PromotionEntity createPromotion(PromotionEntity promotion) {
        return promotionRepository.save(promotion);
    }

    // Blog Posts
    @Cacheable(value = "blogs")
    public List<BlogPostEntity> getPublishedBlogs() {
        return blogPostRepository.findByStatusOrderByCreatedAtDesc("Published");
    }

    @Transactional
    @CacheEvict(value = "blogs", allEntries = true)
    public BlogPostEntity createBlogPost(BlogPostEntity blogPost) {
        return blogPostRepository.save(blogPost);
    }

    // Onboarding Slides (App CMS)
    public List<OnboardingSlideEntity> getOnboardingSlides() {
        List<OnboardingSlideEntity> slides = onboardingSlideRepository.findByOrderBySlideOrderAsc();
        if (slides == null || slides.isEmpty()) {
            List<OnboardingSlideEntity> defaults = new ArrayList<>();
            defaults.add(OnboardingSlideEntity.builder()
                    .id("slide_1")
                    .slideOrder(1)
                    .title("Cleaner Fuel Greener Future")
                    .subtitle("Power your home with EcoFuel and contribute to a cleaner tomorrow.")
                    .imageUrl("/images/banners/onboarding_1.png")
                    .iconName("eco")
                    .build());
            defaults.add(OnboardingSlideEntity.builder()
                    .id("slide_2")
                    .slideOrder(2)
                    .title("Easy Cylinder Booking")
                    .subtitle("Book your LPG cylinder in seconds. Fast, reliable, and doorstep delivery.")
                    .imageUrl("/images/banners/onboarding_2.png")
                    .iconName("propane_tank")
                    .build());
            defaults.add(OnboardingSlideEntity.builder()
                    .id("slide_3")
                    .slideOrder(3)
                    .title("Turn Plastic Into Value")
                    .subtitle("Sell your plastic waste and earn money while helping the environment.")
                    .imageUrl("/images/banners/onboarding_3.png")
                    .iconName("recycling")
                    .build());
            return onboardingSlideRepository.saveAll(defaults);
        }
        return slides;
    }

    @Transactional
    public List<OnboardingSlideEntity> saveOnboardingSlides(List<OnboardingSlideEntity> slides) {
        if (slides != null && !slides.isEmpty()) {
            for (int i = 0; i < slides.size(); i++) {
                OnboardingSlideEntity slide = slides.get(i);
                if (slide.getId() == null || slide.getId().isBlank()) {
                    slide.setId("slide_" + (i + 1));
                }
                if (slide.getSlideOrder() == null) {
                    slide.setSlideOrder(i + 1);
                }
            }
            return onboardingSlideRepository.saveAll(slides);
        }
        return getOnboardingSlides();
    }

    // App Splash Branding (App CMS)
    public com.aazhyorin.backend.entity.AppBrandingEntity getAppBranding() {
        return appBrandingRepository.findById("main_branding")
                .orElseGet(() -> appBrandingRepository.save(com.aazhyorin.backend.entity.AppBrandingEntity.builder()
                        .id("main_branding")
                        .appLogoUrl("")
                        .brandName("AAZHYORIN")
                        .brandSubtext("— CLEANTECH —")
                        .splashTagline("Cleaner Fuel\nBetter Tomorrow")
                        .build()));
    }

    @Transactional
    public com.aazhyorin.backend.entity.AppBrandingEntity saveAppBranding(com.aazhyorin.backend.entity.AppBrandingEntity branding) {
        branding.setId("main_branding");
        return appBrandingRepository.save(branding);
    }
}
