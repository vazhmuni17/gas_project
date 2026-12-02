import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../models/delivery_order.dart';
import '../../services/device_actions.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import 'reached_customer_screen.dart';

class NavigationScreen extends StatelessWidget {
  const NavigationScreen({super.key, required this.orderId});

  final String orderId;

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final order = controller.orderById(orderId);

    if (order == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Navigation')),
        body: const Center(child: Text('Order is no longer available.')),
      );
    }

    final busy = controller.isOrderBusy(order.apiId);
    return Scaffold(
      appBar: AppBar(title: const Text('Navigation')),
      body: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 14, 20, 24),
          child: Column(
            children: [
              if (controller.errorMessage != null) ...[
                ErrorBanner(
                  message: controller.errorMessage!,
                  onRetry: controller.refreshAll,
                ),
                const SizedBox(height: 14),
              ],
              Expanded(
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [AppColors.softBlue, Color(0xFFE8F5E9)],
                    ),
                    borderRadius: BorderRadius.circular(26),
                    border: Border.all(color: AppColors.line),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Container(
                        width: 94,
                        height: 94,
                        decoration: const BoxDecoration(
                          color: Colors.white,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.map_outlined,
                          color: AppColors.blue,
                          size: 48,
                        ),
                      ),
                      const SizedBox(height: 22),
                      Text(
                        order.address.isEmpty
                            ? 'Customer address was not provided'
                            : order.address,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                      if (order.landmark.isNotEmpty) ...[
                        const SizedBox(height: 8),
                        Text(
                          'Landmark: ${order.landmark}',
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: AppColors.muted),
                        ),
                      ],
                      if (order.distance.isNotEmpty) ...[
                        const SizedBox(height: 12),
                        Text(
                          order.distance,
                          style: const TextStyle(
                            color: AppColors.blue,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ],
                      const SizedBox(height: 24),
                      OutlinedButton.icon(
                        onPressed: order.address.isEmpty &&
                                (order.latitude == null || order.longitude == null)
                            ? null
                            : () => _openMap(context, order),
                        icon: const Icon(Icons.navigation_rounded),
                        label: const Text('Open Live Maps'),
                      ),
                      if (order.phone.isNotEmpty) ...[
                        const SizedBox(height: 12),
                        TextButton.icon(
                          onPressed: () => _call(context, order.phone),
                          icon: const Icon(Icons.call_outlined),
                          label: Text('Call ${order.customer.isEmpty ? 'Customer' : order.customer}'),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 18),
              FilledButton.icon(
                onPressed: busy
                    ? null
                    : () async {
                        final updated = await controller.updateOrderStatus(
                          order.id,
                          DeliveryStatus.reached,
                        );
                        if (!context.mounted) return;
                        if (updated == null) {
                          showAppMessage(
                            context,
                            controller.errorMessage ?? 'Could not update order.',
                          );
                          return;
                        }
                        Navigator.of(context).pushReplacement(
                          MaterialPageRoute<void>(
                            builder: (_) => ReachedCustomerScreen(orderId: updated.id),
                          ),
                        );
                      },
                icon: busy
                    ? const SizedBox(
                        width: 20,
                        height: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                    : const Icon(Icons.location_on_rounded),
                label: const Text('Mark as Reached'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _openMap(BuildContext context, DeliveryOrder order) async {
    final opened = await DeviceActions.openMap(
      address: order.address,
      latitude: order.latitude,
      longitude: order.longitude,
    );
    if (!opened && context.mounted) {
      showAppMessage(context, 'No maps app is available on this device.');
    }
  }

  Future<void> _call(BuildContext context, String phone) async {
    if (!await DeviceActions.call(phone) && context.mounted) {
      showAppMessage(context, 'No phone app is available on this device.');
    }
  }
}
