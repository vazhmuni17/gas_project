import 'package:flutter/material.dart';
import 'package:smooth_page_indicator/smooth_page_indicator.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_strings.dart';
import '../../app/routes.dart';
import '../../services/api_service.dart';
import 'onboarding_page.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final PageController _pageController = PageController();
  int _currentPage = 0;

  List<Map<String, dynamic>> _pages = [
    {
      'title': AppStrings.onboarding1Title,
      'subtitle': AppStrings.onboarding1Subtitle,
      'icon': Icons.eco,
    },
    {
      'title': AppStrings.onboarding2Title,
      'subtitle': AppStrings.onboarding2Subtitle,
      'icon': Icons.propane_tank,
    },
    {
      'title': AppStrings.onboarding3Title,
      'subtitle': AppStrings.onboarding3Subtitle,
      'icon': Icons.recycling,
    },
  ];

  @override
  void initState() {
    super.initState();
    _fetchOnboardingSlides();
  }

  Future<void> _fetchOnboardingSlides() async {
    try {
      final response = await ApiService().getOnboardingSlides();
      final rawData = response.data;
      List<dynamic> list = [];
      if (rawData is List) {
        list = rawData;
      } else if (rawData is Map && rawData['data'] is List) {
        list = rawData['data'];
      }

      if (list.isNotEmpty) {
        final icons = [Icons.eco, Icons.propane_tank, Icons.recycling];
        final List<Map<String, dynamic>> fetched = [];

        for (int i = 0; i < list.length; i++) {
          final item = list[i] as Map;
          fetched.add({
            'title': item['title']?.toString() ?? 'EcoFuel Service',
            'subtitle': item['subtitle']?.toString() ?? '',
            'imageUrl': item['imageUrl']?.toString(),
            'icon': icons[i % icons.length],
          });
        }

        if (mounted && fetched.isNotEmpty) {
          setState(() {
            _pages = fetched;
          });
        }
      }
    } catch (_) {}
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  void _onNext() {
    if (_currentPage < _pages.length - 1) {
      _pageController.nextPage(
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
    } else {
      Navigator.pushReplacementNamed(context, AppRoutes.login);
    }
  }

  void _onSkip() {
    Navigator.pushReplacementNamed(context, AppRoutes.login);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.white,
      body: SafeArea(
        child: Column(
          children: [
            // Skip button
            Align(
              alignment: Alignment.topRight,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: TextButton(
                  onPressed: _onSkip,
                  child: const Text(
                    AppStrings.skip,
                    style: TextStyle(
                      fontSize: 15,
                      color: AppColors.textSecondary,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ),
              ),
            ),
            // Pages
            Expanded(
              child: PageView.builder(
                controller: _pageController,
                itemCount: _pages.length,
                onPageChanged: (index) {
                  setState(() => _currentPage = index);
                },
                itemBuilder: (context, index) {
                  final page = _pages[index];
                  return OnboardingPage(
                    title: page['title'] as String,
                    subtitle: page['subtitle'] as String,
                    icon: page['icon'] as IconData,
                    imageUrl: page['imageUrl'] as String?,
                  );
                },
              ),
            ),
            // Indicator + Button
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  SmoothPageIndicator(
                    controller: _pageController,
                    count: _pages.length,
                    effect: const ExpandingDotsEffect(
                      dotColor: AppColors.divider,
                      activeDotColor: AppColors.primary,
                      dotHeight: 8,
                      dotWidth: 8,
                      expansionFactor: 3,
                      spacing: 8,
                    ),
                  ),
                  GestureDetector(
                    onTap: _onNext,
                    child: Container(
                      width: 60,
                      height: 60,
                      decoration: const BoxDecoration(
                        color: AppColors.primaryDark,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(
                        Icons.arrow_forward,
                        color: AppColors.white,
                        size: 28,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
