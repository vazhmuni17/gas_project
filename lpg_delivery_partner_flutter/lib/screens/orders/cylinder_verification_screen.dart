import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import 'delivery_confirmation_screen.dart';

class CylinderVerificationScreen extends StatelessWidget {
  const CylinderVerificationScreen({super.key, required this.orderId});

  final String orderId;

  @override
  Widget build(BuildContext context) {
    final order = AppScope.of(context).orderById(orderId);
    if (order == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Cylinder Verification')),
        body: const Center(child: Text('Order is no longer available.')),
      );
    }
    return Scaffold(
      appBar: AppBar(title: const Text('Cylinder Verification')),
      body: SafeArea(
        top: false,
        child: Column(
          children: [
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 16),
                child: Column(
                  children: [
                    Container(
                      width: 80,
                      height: 80,
                      decoration: const BoxDecoration(
                        color: AppColors.softGreen,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.verified_rounded, size: 48, color: AppColors.green),
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Cylinder Verified',
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'The scanned cylinder matches this delivery order.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: AppColors.muted, fontSize: 13),
                    ),
                    const SizedBox(height: 20),
                    AppCard(
                      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
                      child: Column(
                        children: [
                          const CylinderTile(size: 72),
                          const SizedBox(height: 14),
                          _VerifyRow(
                            label: 'Cylinder ID',
                            value: order.cylinderCode ?? 'Verified by backend',
                          ),
                          const Divider(height: 22),
                          _VerifyRow(
                            label: 'Type',
                            value: order.customerType.isEmpty
                                ? 'Not provided'
                                : order.customerType,
                          ),
                          const Divider(height: 22),
                          _VerifyRow(
                            label: 'Weight',
                            value: order.cylinderWeight.isEmpty
                                ? 'Not provided'
                                : order.cylinderWeight,
                          ),
                          const Divider(height: 22),
                          _VerifyRow(label: 'Order ID', value: '#${order.id}'),
                          const Divider(height: 22),
                          const _VerifyRow(label: 'Status', value: 'Valid', valueColor: AppColors.green),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
              child: FilledButton.icon(
                onPressed: () {
                  Navigator.of(context).pushReplacement(
                    MaterialPageRoute<void>(builder: (_) => DeliveryConfirmationScreen(orderId: order.id)),
                  );
                },
                icon: const Icon(Icons.arrow_forward_rounded),
                label: const Text('Continue Delivery'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _VerifyRow extends StatelessWidget {
  const _VerifyRow({required this.label, required this.value, this.valueColor = AppColors.ink});

  final String label;
  final String value;
  final Color valueColor;

  @override
  Widget build(BuildContext context) => Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: AppColors.muted)),
          Text(value, style: TextStyle(fontWeight: FontWeight.w800, color: valueColor)),
        ],
      );
}
