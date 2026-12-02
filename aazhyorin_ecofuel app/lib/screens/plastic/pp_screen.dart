import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';
import '../../app/routes.dart';

class PPScreen extends StatelessWidget {
  final bool embedded;
  const PPScreen({super.key, this.embedded = false});

  @override
  Widget build(BuildContext context) {
    final plasticCategories = [
      _PlasticCategory('PET Bottles (Clean)', Icons.water_drop_outlined, '₹ 15/Kg'),
      _PlasticCategory('Plastic Containers', Icons.inventory_2_outlined, '₹ 10/Kg'),
      _PlasticCategory('Milk Pouches', Icons.local_drink_outlined, '₹ 8/Kg'),
      _PlasticCategory('Other Plastic', Icons.recycling, '₹ 5/Kg'),
    ];

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: embedded ? null : const CustomAppBar(title: 'Plastic Purchase (PP)'),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (embedded) ...[
              const SizedBox(height: 8),
              const Text(
                'Plastic Purchase (PP)',
                style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
              ),
              const SizedBox(height: AppSizes.lg),
            ],
            // Hero banner
            Container(
              width: double.infinity,
              constraints: const BoxConstraints(minHeight: 230),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFFE8F5E9), Color(0xFFC8E6C9)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Stack(
                alignment: Alignment.centerLeft,
                children: [
                  Positioned(
                    right: 16,
                    bottom: 0,
                    child: Opacity(
                      opacity: 0.1,
                      child: Icon(
                        Icons.recycling,
                        size: 140, // Increased size
                        color: AppColors.primary,
                      ),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32), // Increased vertical padding
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Text(
                          'Turn Plastic\nInto Value',
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w900,
                            color: AppColors.primaryDark,
                            height: 1.1,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'We buy plastic,\nyou earn money!',
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w500,
                            color: AppColors.primary.withValues(alpha: 0.8),
                            height: 1.3,
                          ),
                        ),
                        const SizedBox(height: 16),
                        GestureDetector(
                          onTap: () => Navigator.pushNamed(context, AppRoutes.plasticPickup),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                            decoration: BoxDecoration(
                              color: AppColors.accent,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: const Text(
                              'Sell Plastic',
                              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.primaryDark),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 32),

            // Plastic Categories
            const Text('Plastic Categories',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textPrimary)),
            const SizedBox(height: 16),
            ...plasticCategories.map((cat) => _buildCategoryCard(context, cat)),
            const SizedBox(height: 32),

            // Schedule Pickup button
            SizedBox(
              width: double.infinity,
              height: 54,
              child: ElevatedButton(
                onPressed: () => Navigator.pushNamed(context, AppRoutes.plasticPickup),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primaryDark,
                  foregroundColor: AppColors.white,
                  elevation: 0,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                child: const Text('Schedule Pickup',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
              ),
            ),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  Widget _buildCategoryCard(BuildContext context, _PlasticCategory cat) {
    return InkWell(
      onTap: () => Navigator.pushNamed(context, AppRoutes.plasticPickup),
      borderRadius: BorderRadius.circular(12),
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        decoration: BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.circular(12),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.02),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: AppColors.primarySurface,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(cat.icon, color: AppColors.primary, size: 24),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Text(cat.name,
                  style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
            ),
            Text(cat.pricePerKg,
                style: const TextStyle(
                    fontSize: 14, fontWeight: FontWeight.w800, color: AppColors.primary)),
            const SizedBox(width: 8),
            const Icon(Icons.chevron_right, color: AppColors.textHint, size: 20),
          ],
        ),
      ),
    );
  }
}

class _PlasticCategory {
  final String name;
  final IconData icon;
  final String pricePerKg;
  const _PlasticCategory(this.name, this.icon, this.pricePerKg);
}
