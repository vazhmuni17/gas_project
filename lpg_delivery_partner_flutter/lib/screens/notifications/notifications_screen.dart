import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../models/app_notification.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import '../orders/order_details_screen.dart';

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final items = controller.notifications;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          IconButton(
            tooltip: 'Refresh notifications',
            onPressed: controller.loading ? null : controller.refreshAll,
            icon: const Icon(Icons.refresh_rounded),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: controller.refreshAll,
        color: AppColors.red,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(20, 10, 20, 30),
          children: [
            if (controller.errorMessage != null) ...[
              ErrorBanner(
                message: controller.errorMessage!,
                onRetry: controller.refreshAll,
              ),
              const SizedBox(height: 12),
            ],
            if (controller.loading && items.isEmpty)
              const Padding(
                padding: EdgeInsets.all(40),
                child: Center(child: CircularProgressIndicator(color: AppColors.red)),
              )
            else if (items.isEmpty)
              EmptyStateCard(
                icon: Icons.notifications_none_rounded,
                title: 'No notifications',
                message: 'Live order updates from the backend will appear here.',
                actionLabel: 'Refresh',
                onAction: controller.refreshAll,
              )
            else
              for (var i = 0; i < items.length; i++) ...[
                _NotificationCard(
                  item: items[i],
                  onTap: items[i].orderId == null
                      ? null
                      : () {
                          final order = controller.orderById(items[i].orderId!);
                          if (order == null) return;
                          Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => OrderDetailsScreen(orderId: order.id),
                            ),
                          );
                        },
                ),
                if (i != items.length - 1) const SizedBox(height: 12),
              ],
          ],
        ),
      ),
    );
  }
}

class _NotificationCard extends StatelessWidget {
  const _NotificationCard({required this.item, this.onTap});

  final AppNotification item;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final (icon, color) = _appearance(item.type);
    return AppCard(
      onTap: onTap,
      color: item.read ? Colors.white : color.withValues(alpha: .035),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          IconBubble(icon: icon, color: color),
          const SizedBox(width: 13),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        item.title.isEmpty ? 'Backend update' : item.title,
                        style: const TextStyle(fontWeight: FontWeight.w900),
                      ),
                    ),
                    if (!item.read)
                      const CircleAvatar(radius: 4, backgroundColor: AppColors.red),
                  ],
                ),
                if (item.message.isNotEmpty) ...[
                  const SizedBox(height: 5),
                  Text(item.message, style: const TextStyle(color: AppColors.muted)),
                ],
                if (item.createdAt != null) ...[
                  const SizedBox(height: 8),
                  Text(
                    _relativeTime(item.createdAt!),
                    style: TextStyle(
                      color: color,
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }

  (IconData, Color) _appearance(String type) {
    final normalized = type.toUpperCase();
    if (normalized.contains('COMPLET') || normalized.contains('DELIVER')) {
      return (Icons.task_alt_rounded, AppColors.green);
    }
    if (normalized.contains('CANCEL') || normalized.contains('ERROR')) {
      return (Icons.cancel_outlined, AppColors.red);
    }
    if (normalized.contains('VERIF')) {
      return (Icons.verified_outlined, AppColors.purple);
    }
    if (normalized.contains('OUT') || normalized.contains('PROGRESS')) {
      return (Icons.delivery_dining_rounded, AppColors.blue);
    }
    return (Icons.notifications_active_outlined, AppColors.orange);
  }

  String _relativeTime(DateTime value) {
    final difference = DateTime.now().difference(value.toLocal());
    if (difference.isNegative || difference.inMinutes < 1) return 'Just now';
    if (difference.inMinutes < 60) return '${difference.inMinutes} min ago';
    if (difference.inHours < 24) return '${difference.inHours} hr ago';
    if (difference.inDays < 7) return '${difference.inDays} days ago';
    final local = value.toLocal();
    return '${local.day.toString().padLeft(2, '0')}/'
        '${local.month.toString().padLeft(2, '0')}/${local.year}';
  }
}
