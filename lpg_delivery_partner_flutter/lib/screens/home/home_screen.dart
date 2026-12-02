import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../models/delivery_order.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import '../notifications/notifications_screen.dart';
import '../orders/order_details_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final visibleOrders = controller.orders.take(3).toList();
    final profile = controller.profile;

    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: controller.refreshAll,
        color: AppColors.red,
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
            SliverPadding(
              padding: const EdgeInsets.fromLTRB(20, 18, 20, 28),
              sliver: SliverList.list(
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              _greeting,
                              style: const TextStyle(fontSize: 18, color: AppColors.muted),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              '${profile?.displayName ?? 'Delivery Partner'} 👋',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(fontSize: 27, fontWeight: FontWeight.w900),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              profile?.vehicleNumber.isNotEmpty == true
                                  ? 'Vehicle: ${profile!.vehicleNumber}'
                                  : 'LPG Delivery Executive',
                              style: const TextStyle(
                                fontSize: 13,
                                color: AppColors.muted,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                      ),
                      Stack(
                        clipBehavior: Clip.none,
                        children: [
                          IconButton.filledTonal(
                            onPressed: () => Navigator.of(context).push(
                              MaterialPageRoute<void>(
                                settings: const RouteSettings(name: '/notifications'),
                                builder: (_) => const NotificationsScreen(),
                              ),
                            ),
                            icon: const Icon(Icons.notifications_none_rounded, size: 29),
                          ),
                          if (controller.unreadNotificationCount > 0)
                            Positioned(
                              right: 2,
                              top: -3,
                              child: Container(
                                constraints: const BoxConstraints(minWidth: 21, minHeight: 21),
                                padding: const EdgeInsets.symmetric(horizontal: 5),
                                alignment: Alignment.center,
                                decoration: const BoxDecoration(
                                  color: AppColors.red,
                                  shape: BoxShape.circle,
                                ),
                                child: Text(
                                  controller.unreadNotificationCount > 99
                                      ? '99+'
                                      : '${controller.unreadNotificationCount}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 10,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(width: 12),
                      DriverAvatar(
                        avatarUrl: profile?.avatarUrl,
                        name: profile?.displayName ?? 'Delivery Partner',
                        radius: 28,
                        onTap: () => controller.setTab(4),
                      ),
                    ],
                  ),
                  if (controller.errorMessage != null) ...[
                    const SizedBox(height: 16),
                    ErrorBanner(
                      message: controller.errorMessage!,
                      onRetry: controller.refreshAll,
                    ),
                  ],
                  const SizedBox(height: 24),
                  AppCard(
                    padding: const EdgeInsets.all(16),
                    color: const Color(0xFFFFFBFB),
                    child: Row(
                      children: [
                        const CylinderTile(size: 84, tint: AppColors.red),
                        const SizedBox(width: 15),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'Live Summary',
                                style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                              ),
                              const SizedBox(height: 14),
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  _SummaryValue(
                                    value: '${controller.orders.length}',
                                    label: 'Orders',
                                    color: AppColors.red,
                                  ),
                                  const _SummaryDivider(),
                                  _SummaryValue(
                                    value: '${controller.inProgressCount}',
                                    label: 'In Progress',
                                    color: AppColors.orange,
                                  ),
                                  const _SummaryDivider(),
                                  _SummaryValue(
                                    value: '₹${_money(controller.totalEarnings)}',
                                    label: 'Earnings',
                                    color: AppColors.green,
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 22),
                  SectionHeader(
                    title: 'Current Deliveries',
                    action: controller.orders.isEmpty ? null : 'View All',
                    onAction: () => controller.setTab(1),
                  ),
                  const SizedBox(height: 6),
                  if (controller.loading && controller.orders.isEmpty)
                    const Center(
                      child: Padding(
                        padding: EdgeInsets.all(32),
                        child: CircularProgressIndicator(color: AppColors.red),
                      ),
                    )
                  else if (visibleOrders.isEmpty)
                    EmptyStateCard(
                      icon: Icons.inbox_outlined,
                      title: 'No assigned deliveries',
                      message: 'New orders from the backend will appear here.',
                      actionLabel: 'Refresh',
                      onAction: controller.refreshAll,
                    )
                  else
                    AppCard(
                      padding: EdgeInsets.zero,
                      child: Column(
                        children: [
                          for (var i = 0; i < visibleOrders.length; i++) ...[
                            _HomeDeliveryRow(
                              order: visibleOrders[i],
                              onTap: () => Navigator.of(context).push(
                                MaterialPageRoute<void>(
                                  settings: RouteSettings(name: '/orders/${visibleOrders[i].id}'),
                                  builder: (_) => OrderDetailsScreen(
                                    orderId: visibleOrders[i].id,
                                  ),
                                ),
                              ),
                            ),
                            if (i != visibleOrders.length - 1) const Divider(height: 1),
                          ],
                        ],
                      ),
                    ),
                  const SizedBox(height: 22),
                  Row(
                    children: [
                      Expanded(
                        child: _QuickAction(
                          icon: Icons.delivery_dining_outlined,
                          label: 'Active Order',
                          onTap: () => controller.setTab(2),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: _QuickAction(
                          icon: Icons.assignment_outlined,
                          label: 'All Orders',
                          onTap: () => controller.setTab(1),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: _QuickAction(
                          icon: Icons.history_rounded,
                          label: 'Completed',
                          onTap: () => controller.setTab(1),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: _QuickAction(
                          icon: Icons.account_balance_wallet_rounded,
                          label: 'Earnings',
                          onTap: () => controller.setTab(3),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  String get _greeting {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'Good Morning,';
    if (hour < 17) return 'Good Afternoon,';
    return 'Good Evening,';
  }

  String _money(int value) {
    final text = value.toString();
    if (text.length <= 3) return text;
    return '${text.substring(0, text.length - 3)},${text.substring(text.length - 3)}';
  }
}

class _SummaryValue extends StatelessWidget {
  const _SummaryValue({required this.value, required this.label, required this.color});

  final String value;
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) => Column(
        children: [
          Text(value, style: TextStyle(fontSize: 19, fontWeight: FontWeight.w900, color: color)),
          const SizedBox(height: 4),
          Text(label, style: const TextStyle(fontSize: 10, color: AppColors.muted)),
        ],
      );
}

class _SummaryDivider extends StatelessWidget {
  const _SummaryDivider();

  @override
  Widget build(BuildContext context) =>
      Container(width: 1, height: 45, color: AppColors.line);
}

class _HomeDeliveryRow extends StatelessWidget {
  const _HomeDeliveryRow({required this.order, required this.onTap});

  final DeliveryOrder order;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(15),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const CylinderTile(size: 74),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            order.customer.isEmpty ? 'Customer not provided' : order.customer,
                            style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                          ),
                        ),
                        StatusPill(status: order.status),
                      ],
                    ),
                    const SizedBox(height: 7),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(Icons.location_on, color: AppColors.red, size: 18),
                        const SizedBox(width: 5),
                        Expanded(
                          child: Text(
                            order.address.isEmpty ? 'Address not provided' : order.address,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(Icons.schedule, size: 17, color: AppColors.muted),
                        const SizedBox(width: 5),
                        Expanded(
                          child: Text(
                            order.time.isEmpty ? 'Not scheduled' : order.time,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                        ),
                        if (order.distance.isNotEmpty)
                          Text(
                            order.distance,
                            style: const TextStyle(
                              color: AppColors.red,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      );
}

class _QuickAction extends StatelessWidget {
  const _QuickAction({required this.icon, required this.label, required this.onTap});

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Material(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(18),
          child: Container(
            height: 104,
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppColors.line),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(icon, color: AppColors.red, size: 30),
                const SizedBox(height: 9),
                Text(
                  label,
                  textAlign: TextAlign.center,
                  maxLines: 2,
                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700),
                ),
              ],
            ),
          ),
        ),
      );
}
