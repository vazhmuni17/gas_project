import 'dart:convert';
import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../app/routes.dart';
import '../../services/api_service.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _fadeAnimation;
  late Animation<double> _scaleAnimation;

  String? _customLogoUrl;
  String _brandName = 'AAZHYORIN';
  String _brandSubtext = '— CLEANTECH —';
  String _tagline = 'Cleaner Fuel\nBetter Tomorrow';

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    );
    _fadeAnimation = Tween<double>(begin: 0, end: 1).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeIn),
    );
    _scaleAnimation = Tween<double>(begin: 0.8, end: 1).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeOutBack),
    );
    _controller.forward();

    _fetchBranding();

    Future.delayed(const Duration(seconds: 3), () {
      if (mounted) {
        Navigator.pushReplacementNamed(context, AppRoutes.onboarding);
      }
    });
  }

  Future<void> _fetchBranding() async {
    try {
      final response = await ApiService().getAppBranding();
      final data = response.data;
      Map<String, dynamic> map = {};
      if (data is Map && data['data'] is Map) {
        map = Map<String, dynamic>.from(data['data']);
      } else if (data is Map) {
        map = Map<String, dynamic>.from(data);
      }

      if (map.isNotEmpty) {
        if (mounted) {
          setState(() {
            _customLogoUrl = map['appLogoUrl']?.toString();
            if (map['brandName'] != null && map['brandName'].toString().isNotEmpty) {
              _brandName = map['brandName'].toString();
            }
            if (map['brandSubtext'] != null && map['brandSubtext'].toString().isNotEmpty) {
              _brandSubtext = map['brandSubtext'].toString();
            }
            if (map['splashTagline'] != null && map['splashTagline'].toString().isNotEmpty) {
              _tagline = map['splashTagline'].toString();
            }
          });
        }
      }
    } catch (_) {}
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Widget _buildLogoWidget() {
    if (_customLogoUrl != null && _customLogoUrl!.isNotEmpty) {
      if (_customLogoUrl!.startsWith('data:image')) {
        try {
          final base64Str = _customLogoUrl!.split(',').last;
          final bytes = base64Decode(base64Str);
          return Image.memory(
            bytes,
            width: 110,
            height: 110,
            fit: BoxFit.contain,
            errorBuilder: (context, error, stackTrace) => _buildDefaultDropIcon(),
          );
        } catch (_) {
          return _buildDefaultDropIcon();
        }
      } else if (_customLogoUrl!.startsWith('http')) {
        return Image.network(
          _customLogoUrl!,
          width: 110,
          height: 110,
          fit: BoxFit.contain,
          errorBuilder: (context, error, stackTrace) => _buildDefaultDropIcon(),
        );
      }
    }
    return _buildDefaultDropIcon();
  }

  Widget _buildDefaultDropIcon() {
    return const Icon(
      Icons.water_drop,
      size: 100,
      color: AppColors.accent, // Golden yellow
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            colors: [Color(0xFF06220E), Color(0xFF0D3A1A), Color(0xFF164E1B)],
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
          ),
        ),
        child: Stack(
          children: [
            // Full screen background pattern seamlessly covering entire splash screen
            Positioned.fill(
              child: Opacity(
                opacity: 0.12,
                child: Image.asset(
                  'assets/images/illustrations/bg_pattern.png',
                  fit: BoxFit.cover,
                  errorBuilder: (context, error, stackTrace) => const SizedBox.shrink(),
                ),
              ),
            ),
            
            // Content
            Center(
              child: AnimatedBuilder(
                animation: _controller,
                builder: (context, child) {
                  return Opacity(
                    opacity: _fadeAnimation.value,
                    child: Transform.scale(
                      scale: _scaleAnimation.value,
                      child: child,
                    ),
                  );
                },
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    // Logo Container (Supports dynamic logo uploaded from CMS)
                    Container(
                      width: 160,
                      height: 160,
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: AppColors.white.withValues(alpha: 0.05),
                      ),
                      child: Center(
                        child: _buildLogoWidget(),
                      ),
                    ),
                    const SizedBox(height: 32),
                    
                    // Brand Name
                    Text(
                      _brandName,
                      style: const TextStyle(
                        fontSize: 36,
                        fontWeight: FontWeight.w900,
                        color: AppColors.white,
                        letterSpacing: 4,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _brandSubtext,
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: AppColors.white,
                        letterSpacing: 6,
                      ),
                    ),
                    const SizedBox(height: 40),
                    
                    // Dynamic Tagline
                    Text(
                      _tagline,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w300,
                        color: AppColors.white,
                        letterSpacing: 1,
                        height: 1.3,
                      ),
                    ),
                    
                    const SizedBox(height: 60),
                    
                    // Loading indicator
                    const SizedBox(
                      width: 24,
                      height: 24,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        valueColor: AlwaysStoppedAnimation<Color>(AppColors.white),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

