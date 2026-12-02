import 'package:flutter/material.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/custom_text_field.dart';
import '../../widgets/primary_button.dart';

class ChangePasswordScreen extends StatelessWidget {
  const ChangePasswordScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'Change Password'),
      body: Padding(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        child: Column(
          children: [
            const CustomTextField(label: 'Current Password', obscureText: true),
            const SizedBox(height: AppSizes.lg),
            const CustomTextField(label: 'New Password', obscureText: true),
            const SizedBox(height: AppSizes.lg),
            const CustomTextField(label: 'Confirm New Password', obscureText: true),
            const SizedBox(height: AppSizes.xxl),
            PrimaryButton(text: 'Update Password', onPressed: () => Navigator.pop(context)),
          ],
        ),
      ),
    );
  }
}
