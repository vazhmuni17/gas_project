import 'package:flutter/material.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';

class TermsScreen extends StatelessWidget {
  const TermsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'Terms & Conditions'),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        child: const Text(
          '1. Acceptance of Terms\nBy accessing and using Aazhyorin EcoFuel services, you agree to comply with all terms herein.\n\n2. Fuel Delivery\nCylinder deliveries are subject to address verification and safety compliance.\n\n3. Plastic Recycling\nAll collected plastic waste must be segregated as per guidelines.',
          style: TextStyle(fontSize: 14, height: 1.6),
        ),
      ),
    );
  }
}
