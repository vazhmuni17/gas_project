import 'package:flutter/material.dart';

class AppColors {
  AppColors._();

  // Primary greens
  static const Color primary = Color(0xFF1B6B2F);
  static const Color primaryDark = Color(0xFF0D4A1E);
  static const Color primaryLight = Color(0xFF2E8B47);
  static const Color primarySurface = Color(0xFFE8F5E9);

  // Accent
  static const Color accent = Color(0xFFF9A825);
  static const Color accentDark = Color(0xFFE65100);

  // Neutrals
  static const Color white = Color(0xFFFFFFFF);
  static const Color background = Color(0xFFF6FAF7);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color divider = Color(0xFFE0E0E0);
  static const Color border = Color(0xFFE0E0E0);

  // Text
  static const Color textPrimary = Color(0xFF1A1A1A);
  static const Color textSecondary = Color(0xFF6B6B6B);
  static const Color textHint = Color(0xFFAAAAAA);
  static const Color textOnPrimary = Color(0xFFFFFFFF);

  // Status
  static const Color success = Color(0xFF2E7D32);
  static const Color successLight = Color(0xFFE8F5E9);
  static const Color warning = Color(0xFFF9A825);
  static const Color warningLight = Color(0xFFFFF8E1);
  static const Color error = Color(0xFFD32F2F);
  static const Color errorLight = Color(0xFFFFEBEE);
  static const Color info = Color(0xFF1565C0);
  static const Color infoLight = Color(0xFFE3F2FD);

  // Status badges
  static const Color statusScheduled = Color(0xFF1565C0);
  static const Color statusScheduledBg = Color(0xFFE3F2FD);
  static const Color statusCompleted = Color(0xFF2E7D32);
  static const Color statusCompletedBg = Color(0xFFE8F5E9);
  static const Color statusCancelled = Color(0xFFD32F2F);
  static const Color statusCancelledBg = Color(0xFFFFEBEE);
  static const Color statusOngoing = Color(0xFFE65100);
  static const Color statusOngoingBg = Color(0xFFFFF3E0);
  static const Color statusDelivered = Color(0xFF2E7D32);
  static const Color statusDeliveredBg = Color(0xFFE8F5E9);

  // Shadow
  static const Color shadow = Color(0x1A000000);
  static const Color cardShadow = Color(0x0F000000);

  // Gradient
  static const LinearGradient primaryGradient = LinearGradient(
    colors: [Color(0xFF1B6B2F), Color(0xFF2E8B47)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient bannerGradient = LinearGradient(
    colors: [Color(0xFF0D4A1E), Color(0xFF1B6B2F)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient splashGradient = LinearGradient(
    colors: [Color(0xFF0D4A1E), Color(0xFF1B6B2F), Color(0xFF2E8B47)],
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
  );
}
