import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../app/routes.dart';

class QuickActions extends StatelessWidget {
  const QuickActions({super.key});

  @override
  Widget build(BuildContext context) {
    final allActions = [
      _QuickAction('Book\nCylinder', Icons.propane_tank, AppRoutes.cylinderList),
      _QuickAction('New\nConnection', Icons.add_circle_outline, AppRoutes.newConnection),
      _QuickAction('PP\n(Purchase)', Icons.recycling, AppRoutes.pp),
      _QuickAction('Plastic\nPickup', Icons.local_shipping, AppRoutes.plasticPickup),
      _QuickAction('Bookings', Icons.receipt_long, AppRoutes.bookings),
      _QuickAction('Offers', Icons.local_offer, AppRoutes.offers),
      _QuickAction('Complaints', Icons.report_problem_outlined, AppRoutes.complaints),
      _QuickAction('More', Icons.more_horiz, AppRoutes.more),
    ];

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: AppSizes.screenPadding),
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        itemCount: allActions.length,
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 4,
          mainAxisSpacing: AppSizes.lg,
          crossAxisSpacing: AppSizes.sm,
          childAspectRatio: 0.75,
        ),
        itemBuilder: (context, index) => _buildItem(context, allActions[index]),
      ),
    );
  }

  Widget _buildItem(BuildContext context, _QuickAction action) {
    return GestureDetector(
      onTap: () => Navigator.pushNamed(context, action.route),
      child: Column(
        children: [
          Container(
            width: 52,
            height: 52,
            decoration: BoxDecoration(
              color: AppColors.primarySurface,
              borderRadius: BorderRadius.circular(AppSizes.radiusMd),
            ),
            child: Icon(
              action.icon,
              color: AppColors.primary,
              size: 26,
            ),
          ),
          const SizedBox(height: 6),
            Expanded(
            child: Text(
              action.label,
              textAlign: TextAlign.center,
              maxLines: 2,
              style: const TextStyle(
                fontSize: 11, // Increased from 10
                fontWeight: FontWeight.w600, // Slightly bolder
                color: AppColors.textPrimary,
                height: 1.2,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _QuickAction {
  final String label;
  final IconData icon;
  final String route;
  const _QuickAction(this.label, this.icon, this.route);
}
