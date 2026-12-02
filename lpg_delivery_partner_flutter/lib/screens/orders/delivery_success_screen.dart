import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../state/app_controller.dart';
import '../../widgets/app_shell.dart';
import '../../widgets/common_widgets.dart';

class DeliverySuccessScreen extends StatelessWidget {
  const DeliverySuccessScreen({super.key, required this.orderId});

  final String orderId;

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final order = controller.orderById(orderId);
    if (order == null) {
      return Scaffold(
        body: SafeArea(
          child: Center(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: EmptyStateCard(
                icon: Icons.search_off_rounded,
                title: 'Receipt unavailable',
                message: 'Refresh the backend order list and try again.',
                actionLabel: 'Back to Orders',
                onAction: () {
                  controller.setTab(1);
                  Navigator.of(context).pushAndRemoveUntil(
                    MaterialPageRoute<void>(builder: (_) => const AppShell()),
                    (_) => false,
                  );
                },
              ),
            ),
          ),
        ),
      );
    }
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 16),
                child: Column(
                  children: [
                    const SizedBox(height: 12),
                    Container(
                      width: 88,
                      height: 88,
                      decoration: const BoxDecoration(
                        color: AppColors.softGreen,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.task_alt_rounded, color: AppColors.green, size: 54),
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'Delivery Completed!',
                      style: TextStyle(fontSize: 25, fontWeight: FontWeight.w900),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'The backend confirmed this delivery successfully.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: AppColors.muted, fontSize: 13),
                    ),
                    const SizedBox(height: 20),
                    AppCard(
                      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
                      child: Column(
                        children: [
                          const CylinderTile(size: 72),
                          const SizedBox(height: 10),
                          Text('#${order.id}', style: const TextStyle(color: AppColors.red, fontWeight: FontWeight.w800)),
                          const SizedBox(height: 10),
                          _ReceiptRow(label: 'Customer', value: order.customer),
                          const Divider(height: 22),
                          _ReceiptRow(
                            label: 'Cylinder',
                            value: [
                              if (order.cylinderWeight.isNotEmpty)
                                order.cylinderWeight,
                              if (order.customerType.isNotEmpty)
                                order.customerType,
                            ].join(' • '),
                          ),
                          const Divider(height: 22),
                          _ReceiptRow(
                            label: 'Payment',
                            value: [
                              '₹${order.amount}',
                              if (order.paymentMode.isNotEmpty) order.paymentMode,
                            ].join(' • '),
                          ),
                          const Divider(height: 22),
                          const _ReceiptRow(label: 'Status', value: 'Delivered', valueColor: AppColors.green),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
              child: FilledButton(
                onPressed: () {
                  controller.setTab(1);
                  Navigator.of(context).pushAndRemoveUntil(
                    MaterialPageRoute<void>(builder: (_) => const AppShell()),
                    (_) => false,
                  );
                },
                child: const Text('Back to My Orders'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ReceiptRow extends StatelessWidget {
  const _ReceiptRow({required this.label, required this.value, this.valueColor = AppColors.ink});

  final String label;
  final String value;
  final Color valueColor;

  @override
  Widget build(BuildContext context) => Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: AppColors.muted)),
          Text(value, style: TextStyle(color: valueColor, fontWeight: FontWeight.w800)),
        ],
      );
}
