import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../models/delivery_order.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import 'order_details_screen.dart';

class NewOrderScreen extends StatelessWidget {
  const NewOrderScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final order = controller.activeOrder;
    return SafeArea(
      bottom: false,
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 30),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Active Delivery', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900)),
            const SizedBox(height: 6),
            const Text('Continue the order currently assigned by the backend.', style: TextStyle(color: AppColors.muted)),
            const SizedBox(height: 24),
            Container(
              height: 230,
              width: double.infinity,
              decoration: BoxDecoration(
                gradient: const LinearGradient(colors: [AppColors.darkRed, AppColors.red]),
                borderRadius: BorderRadius.circular(24),
              ),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    width: 96,
                    height: 96,
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: .16),
                      borderRadius: BorderRadius.circular(24),
                    ),
                    child: const Icon(Icons.qr_code_scanner_rounded, color: Colors.white, size: 62),
                  ),
                  const SizedBox(height: 15),
                  const Text('Live Assignment', style: TextStyle(color: Colors.white, fontSize: 21, fontWeight: FontWeight.w900)),
                  const SizedBox(height: 5),
                  Text(
                    order == null ? 'No active backend order' : 'Order #${order.id}',
                    style: const TextStyle(color: Colors.white70),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            const Text('Current Assignment', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
            const SizedBox(height: 12),
            if (controller.errorMessage != null) ...[
              ErrorBanner(
                message: controller.errorMessage!,
                onRetry: controller.refreshAll,
              ),
              const SizedBox(height: 12),
            ],
            if (order == null)
              EmptyStateCard(
                icon: Icons.delivery_dining_outlined,
                title: 'No active assignment',
                message: 'Pull the latest orders from the LPG backend.',
                actionLabel: 'Refresh',
                onAction: controller.refreshAll,
              )
            else ...[
              OrderCard(
                order: order,
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    settings: RouteSettings(name: '/orders/${order.id}'),
                    builder: (_) => OrderDetailsScreen(orderId: order.id),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              FilledButton.icon(
                onPressed: controller.isOrderBusy(order.apiId)
                    ? null
                    : () async {
                        DeliveryOrder? updated = order;
                        if (order.status == DeliveryStatus.assigned ||
                            order.status == DeliveryStatus.upcoming) {
                          updated = await controller.acceptOrder(order.id);
                        }
                        if (!context.mounted) return;
                        if (updated == null) {
                          showAppMessage(
                            context,
                            controller.errorMessage ?? 'Could not accept the order.',
                          );
                          return;
                        }
                        Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) => OrderDetailsScreen(orderId: updated!.id),
                          ),
                        );
                      },
                icon: controller.isOrderBusy(order.apiId)
                    ? const SizedBox(
                        width: 20,
                        height: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                    : const Icon(Icons.delivery_dining_rounded),
                label: Text(
                  order.status == DeliveryStatus.assigned ||
                          order.status == DeliveryStatus.upcoming
                      ? 'Accept & View Order'
                      : 'Continue Delivery',
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
