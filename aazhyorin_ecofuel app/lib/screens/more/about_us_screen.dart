import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';

class AboutUsScreen extends StatelessWidget {
  const AboutUsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'About Us'),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        child: Column(
          children: const [
            Icon(Icons.eco, size: 80, color: AppColors.primary),
            SizedBox(height: 16),
            Text(
              'Aazhyorin Cleantech',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: AppColors.primaryDark),
            ),
            SizedBox(height: 8),
            Text(
              'Cleaner Fuel, Greener Future',
              style: TextStyle(fontSize: 14, color: AppColors.textSecondary),
            ),
            SizedBox(height: 24),
            Text(
              'Aazhyorin Cleantech is committed to providing eco-friendly LPG fuel delivery solutions alongside sustainable plastic waste collection services, creating value for consumers while protecting our planet.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 14, height: 1.5),
            ),
          ],
        ),
      ),
    );
  }
}
