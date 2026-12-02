import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';
import '../../app/routes.dart';

class ConnectionTypeScreen extends StatelessWidget {
  const ConnectionTypeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'Select Connection Type'),
      body: Padding(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        child: Column(
          children: [
            _buildOption(
              context, 'Domestic Connection', 'For Home Use',
              Icons.home_outlined, 'domestic',
            ),
            const SizedBox(height: AppSizes.lg),
            _buildOption(
              context, 'Commercial Connection', 'For Business Use',
              Icons.business_outlined, 'commercial',
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildOption(BuildContext context, String title, String subtitle,
      IconData icon, String type) {
    return GestureDetector(
      onTap: () => Navigator.pushNamed(context, AppRoutes.connectionForm,
          arguments: type),
      child: Container(
        padding: const EdgeInsets.all(AppSizes.xl),
        decoration: BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.circular(AppSizes.radiusLg),
          border: Border.all(color: AppColors.divider),
          boxShadow: [
            BoxShadow(
              color: AppColors.shadow.withValues(alpha: 0.04),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 56,
              height: 56,
              decoration: BoxDecoration(
                color: AppColors.primarySurface,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Icon(icon, color: AppColors.primary, size: 28),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title,
                      style: const TextStyle(
                          fontSize: 16, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 4),
                  Text(subtitle,
                      style: const TextStyle(
                          fontSize: 13, color: AppColors.textSecondary)),
                ],
              ),
            ),
            const Icon(Icons.arrow_forward_ios,
                size: 16, color: AppColors.textHint),
          ],
        ),
      ),
    );
  }
}
