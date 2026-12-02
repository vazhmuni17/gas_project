import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';

class ContactUsScreen extends StatelessWidget {
  const ContactUsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'Contact Us'),
      body: Padding(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        child: Column(
          children: const [
            ListTile(
              leading: Icon(Icons.phone, color: AppColors.primary),
              title: Text('Call Support'),
              subtitle: Text('+91 1800 123 4567'),
            ),
            ListTile(
              leading: Icon(Icons.email, color: AppColors.primary),
              title: Text('Email Support'),
              subtitle: Text('support@aazhyorin.com'),
            ),
            ListTile(
              leading: Icon(Icons.location_on, color: AppColors.primary),
              title: Text('Head Office'),
              subtitle: Text('Aazhyorin Cleantech, Anna Nagar, Chennai - 600040'),
            ),
          ],
        ),
      ),
    );
  }
}
