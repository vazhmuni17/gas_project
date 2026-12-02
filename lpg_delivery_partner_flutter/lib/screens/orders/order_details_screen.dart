import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../models/delivery_order.dart';
import '../../services/device_actions.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import 'cylinder_scan_screen.dart';
import 'delivery_confirmation_screen.dart';
import 'delivery_success_screen.dart';
import 'navigation_screen.dart';
import 'reached_customer_screen.dart';

class OrderDetailsScreen extends StatelessWidget {
  const OrderDetailsScreen({super.key, required this.orderId});

  final String orderId;

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final order = controller.orderById(orderId);

    if (order == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Order Details')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: EmptyStateCard(
              icon: Icons.search_off_rounded,
              title: 'Order is no longer available',
              message: 'Refresh the backend order list and try again.',
              actionLabel: 'Refresh',
              onAction: controller.refreshAll,
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Order Details'),
        actions: [
          IconButton(
            tooltip: 'Refresh order',
            onPressed: controller.isOrderBusy(order.apiId)
                ? null
                : () async {
                    await controller.refreshOrders();
                  },
            icon: const Icon(Icons.refresh_rounded),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: SafeArea(
        top: false,
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 10, 20, 32),
          child: Column(
            children: [
              if (controller.errorMessage != null) ...[
                ErrorBanner(
                  message: controller.errorMessage!,
                  onRetry: controller.refreshAll,
                ),
                const SizedBox(height: 14),
              ],
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  StatusPill(status: order.status, compact: false),
                  Text(
                    '#${order.id}',
                    style: const TextStyle(
                      color: AppColors.red,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              AppCard(
                padding: EdgeInsets.zero,
                child: Column(
                  children: [
                    Padding(
                      padding: const EdgeInsets.all(18),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const IconBubble(
                            icon: Icons.person_rounded,
                            color: AppColors.red,
                            size: 54,
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'Customer',
                                  style: TextStyle(color: AppColors.muted),
                                ),
                                Text(
                                  order.customer.isEmpty
                                      ? 'Not provided'
                                      : order.customer,
                                  style: const TextStyle(
                                    fontSize: 20,
                                    fontWeight: FontWeight.w900,
                                  ),
                                ),
                                if (order.address.isNotEmpty) ...[
                                  const SizedBox(height: 16),
                                  InfoRow(
                                    icon: Icons.location_on,
                                    title: order.address,
                                    subtitle: order.landmark.isEmpty
                                        ? null
                                        : 'Landmark: ${order.landmark}',
                                  ),
                                ],
                              ],
                            ),
                          ),
                          if (order.phone.isNotEmpty)
                            IconButton.filledTonal(
                              onPressed: () => _call(context, order.phone),
                              icon: const Icon(Icons.call, color: AppColors.red),
                            ),
                        ],
                      ),
                    ),
                    const Divider(height: 1),
                    Padding(
                      padding: const EdgeInsets.all(18),
                      child: Row(
                        children: [
                          const CylinderTile(size: 86),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'LPG Cylinder',
                                  style: TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                                Text(
                                  [
                                    if (order.cylinderWeight.isNotEmpty)
                                      order.cylinderWeight,
                                    if (order.customerType.isNotEmpty)
                                      order.customerType,
                                  ].join(' • '),
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  'Qty: ${order.quantity}',
                                  style: const TextStyle(color: AppColors.muted),
                                ),
                              ],
                            ),
                          ),
                          MoneyText(order.amount, size: 21),
                        ],
                      ),
                    ),
                    const Divider(height: 1),
                    Padding(
                      padding: const EdgeInsets.fromLTRB(18, 18, 18, 6),
                      child: _OrderTimeline(status: order.status),
                    ),
                    if (order.time.isNotEmpty)
                      Container(
                        margin: const EdgeInsets.all(16),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 13,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.softBlue,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Row(
                          children: [
                            const Icon(Icons.schedule, color: AppColors.blue),
                            const SizedBox(width: 10),
                            const Expanded(
                              child: Text(
                                'Scheduled Delivery',
                                style: TextStyle(
                                  color: AppColors.blue,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                            Flexible(
                              child: Text(
                                order.time,
                                textAlign: TextAlign.end,
                                style: const TextStyle(
                                  color: AppColors.blue,
                                  fontWeight: FontWeight.w800,
                                  fontSize: 12,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              AppCard(
                child: Column(
                  children: [
                    InfoRow(
                      icon: Icons.account_balance_wallet_rounded,
                      title: 'Payment Type',
                      trailing: Text(
                        order.paymentMode.isEmpty ? 'Not provided' : order.paymentMode,
                        style: const TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                    const Divider(height: 28),
                    InfoRow(
                      icon: Icons.currency_rupee_rounded,
                      title: 'Order Amount',
                      trailing: MoneyText(order.amount, size: 16),
                    ),
                    if (order.paymentStatus.isNotEmpty) ...[
                      const Divider(height: 28),
                      InfoRow(
                        icon: Icons.verified_outlined,
                        title: 'Payment Status',
                        trailing: Text(
                          order.paymentStatus,
                          style: const TextStyle(fontWeight: FontWeight.w700),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              if (order.note.isNotEmpty) ...[
                const SizedBox(height: 16),
                AppCard(
                  child: InfoRow(
                    icon: Icons.notes_rounded,
                    title: 'Order Note',
                    subtitle: order.note,
                  ),
                ),
              ],
              const SizedBox(height: 18),
              _OrderAction(order: order),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _call(BuildContext context, String phone) async {
    if (!await DeviceActions.call(phone) && context.mounted) {
      showAppMessage(context, 'No phone app is available on this device.');
    }
  }
}

class _OrderAction extends StatelessWidget {
  const _OrderAction({required this.order});

  final DeliveryOrder order;

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final busy = controller.isOrderBusy(order.apiId);

    if (order.status == DeliveryStatus.completed) {
      return FilledButton.icon(
        onPressed: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => DeliverySuccessScreen(orderId: order.id),
          ),
        ),
        icon: const Icon(Icons.receipt_long_rounded),
        label: const Text('View Delivery Receipt'),
      );
    }
    if (order.status == DeliveryStatus.cancelled) {
      return const EmptyStateCard(
        icon: Icons.cancel_outlined,
        title: 'Order cancelled',
        message: 'This delivery cannot be continued.',
      );
    }

    return FilledButton.icon(
      onPressed: busy ? null : () => _continue(context, controller),
      icon: busy
          ? const SizedBox(
              width: 20,
              height: 20,
              child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
            )
          : Icon(
              order.status == DeliveryStatus.assigned ||
                      order.status == DeliveryStatus.upcoming
                  ? Icons.task_alt_rounded
                  : Icons.arrow_forward_rounded,
            ),
      label: Text(_label),
    );
  }

  String get _label => switch (order.status) {
        DeliveryStatus.assigned || DeliveryStatus.upcoming => 'Accept Order',
        DeliveryStatus.confirmed => 'Start Delivery',
        DeliveryStatus.outForDelivery => 'Continue Navigation',
        DeliveryStatus.reached => 'Continue Verification',
        DeliveryStatus.customerVerified => 'Scan Cylinder',
        DeliveryStatus.cylinderVerified => 'Complete Delivery',
        DeliveryStatus.completed => 'View Receipt',
        DeliveryStatus.cancelled => 'Cancelled',
      };

  Future<void> _continue(
    BuildContext context,
    AppController controller,
  ) async {
    DeliveryOrder? updated = order;
    if (order.status == DeliveryStatus.assigned ||
        order.status == DeliveryStatus.upcoming) {
      updated = await controller.acceptOrder(order.id);
      if (!context.mounted) return;
      if (updated == null) {
        showAppMessage(context, controller.errorMessage ?? 'Could not accept order.');
        return;
      }
    } else if (order.status == DeliveryStatus.confirmed) {
      updated = await controller.updateOrderStatus(
        order.id,
        DeliveryStatus.outForDelivery,
      );
      if (!context.mounted) return;
      if (updated == null) {
        showAppMessage(context, controller.errorMessage ?? 'Could not start delivery.');
        return;
      }
    }

    if (!context.mounted) return;
    final next = updated;
    final Widget page = switch (next.status) {
      DeliveryStatus.assigned ||
      DeliveryStatus.upcoming ||
      DeliveryStatus.confirmed ||
      DeliveryStatus.outForDelivery =>
        NavigationScreen(orderId: next.id),
      DeliveryStatus.reached => ReachedCustomerScreen(orderId: next.id),
      DeliveryStatus.customerVerified => CylinderScanScreen(orderId: next.id),
      DeliveryStatus.cylinderVerified =>
        DeliveryConfirmationScreen(orderId: next.id),
      DeliveryStatus.completed => DeliverySuccessScreen(orderId: next.id),
      DeliveryStatus.cancelled => OrderDetailsScreen(orderId: next.id),
    };
    Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => page));
  }
}

class _OrderTimeline extends StatelessWidget {
  const _OrderTimeline({required this.status});

  final DeliveryStatus status;

  @override
  Widget build(BuildContext context) {
    final current = _rank(status);
    const steps = [
      ('Assigned', Icons.assignment_outlined),
      ('Accepted', Icons.check_circle_outline),
      ('Out for Delivery', Icons.delivery_dining_outlined),
      ('Reached Customer', Icons.location_on_outlined),
      ('Delivered', Icons.task_alt_rounded),
    ];
    return Column(
      children: [
        for (var i = 0; i < steps.length; i++)
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: 40,
                child: Column(
                  children: [
                    Container(
                      width: 34,
                      height: 34,
                      decoration: BoxDecoration(
                        color: (i <= current ? AppColors.green : AppColors.muted)
                            .withValues(alpha: .10),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        steps[i].$2,
                        color: i <= current ? AppColors.green : AppColors.muted,
                        size: 20,
                      ),
                    ),
                    if (i != steps.length - 1)
                      Container(
                        width: 1,
                        height: 28,
                        color: i < current ? AppColors.green : AppColors.line,
                      ),
                  ],
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.only(top: 7),
                  child: Text(
                    steps[i].$1,
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      color: i <= current ? AppColors.ink : AppColors.muted,
                    ),
                  ),
                ),
              ),
            ],
          ),
      ],
    );
  }

  int _rank(DeliveryStatus value) => switch (value) {
        DeliveryStatus.assigned || DeliveryStatus.upcoming => 0,
        DeliveryStatus.confirmed => 1,
        DeliveryStatus.outForDelivery => 2,
        DeliveryStatus.reached ||
        DeliveryStatus.customerVerified ||
        DeliveryStatus.cylinderVerified =>
          3,
        DeliveryStatus.completed => 4,
        DeliveryStatus.cancelled => 0,
      };
}
