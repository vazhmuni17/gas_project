import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';
import '../../app/routes.dart';

class MoreScreen extends StatelessWidget {
  const MoreScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'More'),
      body: ListView(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        children: [
          _buildItem(context, 'Payment Portal & Invoices', Icons.account_balance_wallet_outlined, AppRoutes.paymentPortal),
          _buildItem(context, 'Service Areas & Pincodes', Icons.map_outlined, AppRoutes.serviceAreas),
          _buildItem(context, 'Customer Reviews & Feedback', Icons.rate_review_outlined, AppRoutes.reviews),
          _buildItem(context, 'Help & FAQ', Icons.help_outline, AppRoutes.helpFaq),
          _buildItem(context, 'Contact Us', Icons.headset_mic_outlined, AppRoutes.contactUs),
          _buildItem(context, 'About Us', Icons.info_outline, AppRoutes.aboutUs),
          _buildItem(context, 'Terms & Conditions', Icons.description_outlined, AppRoutes.terms),
        ],
      ),
    );
  }

  Widget _buildItem(BuildContext context, String title, IconData icon, String route) {
    return Container(
      margin: const EdgeInsets.only(bottom: AppSizes.sm),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(AppSizes.radiusMd),
        border: Border.all(color: AppColors.divider),
      ),
      child: ListTile(
        leading: Icon(icon, color: AppColors.primary),
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.w500)),
        trailing: const Icon(Icons.chevron_right, color: AppColors.textHint),
        onTap: () => Navigator.pushNamed(context, route),
      ),
    );
  }
}
