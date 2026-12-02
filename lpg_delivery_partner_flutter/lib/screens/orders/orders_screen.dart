import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../models/delivery_order.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import 'order_details_screen.dart';

enum OrderFilter { all, upcoming, completed, cancelled }

class OrdersScreen extends StatefulWidget {
  const OrdersScreen({super.key});

  @override
  State<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends State<OrdersScreen> {
  OrderFilter _filter = OrderFilter.all;
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final orders = controller.orders.where((order) {
      final matchesFilter = switch (_filter) {
        OrderFilter.all => true,
        OrderFilter.upcoming => !order.isFinished,
        OrderFilter.completed => order.status == DeliveryStatus.completed,
        OrderFilter.cancelled => order.status == DeliveryStatus.cancelled,
      };
      if (!matchesFilter) return false;
      final query = _query.trim().toLowerCase();
      return query.isEmpty ||
          order.id.toLowerCase().contains(query) ||
          order.customer.toLowerCase().contains(query) ||
          order.phone.toLowerCase().contains(query);
    }).toList();

    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: controller.refreshOrders,
        color: AppColors.red,
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(20, 18, 20, 28),
            sliver: SliverList.list(
              children: [
                Row(
                  children: [
                    const Expanded(
                      child: Text('My Orders', style: TextStyle(fontSize: 27, fontWeight: FontWeight.w900)),
                    ),
                    IconButton(
                      tooltip: 'Refresh backend orders',
                      onPressed: controller.loading ? null : controller.refreshAll,
                      icon: const Icon(Icons.refresh_rounded, size: 28),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                TextField(
                  onChanged: (value) => setState(() => _query = value),
                  decoration: const InputDecoration(
                    prefixIcon: Icon(Icons.search_rounded),
                    hintText: 'Search order, customer, or phone',
                  ),
                ),
                if (controller.errorMessage != null) ...[
                  const SizedBox(height: 14),
                  ErrorBanner(
                    message: controller.errorMessage!,
                    onRetry: controller.refreshAll,
                  ),
                ],
                const SizedBox(height: 20),
                Container(
                  padding: const EdgeInsets.all(4),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.line),
                  ),
                  child: Row(
                    children: [
                      _FilterTab(label: 'All Orders', value: OrderFilter.all, selected: _filter, onChanged: _setFilter),
                      _FilterTab(label: 'Upcoming', value: OrderFilter.upcoming, selected: _filter, onChanged: _setFilter),
                      _FilterTab(label: 'Completed', value: OrderFilter.completed, selected: _filter, onChanged: _setFilter),
                      _FilterTab(label: 'Cancelled', value: OrderFilter.cancelled, selected: _filter, onChanged: _setFilter),
                    ],
                  ),
                ),
                const SizedBox(height: 18),
                AppCard(
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _OrderStat(icon: Icons.calendar_month_outlined, value: '${controller.orders.length}', label: 'Total', color: AppColors.blue),
                      const _StatLine(),
                      _OrderStat(icon: Icons.check_circle_outline, value: '${controller.completedCount}', label: 'Completed', color: AppColors.green),
                      const _StatLine(),
                      _OrderStat(icon: Icons.schedule, value: '${controller.inProgressCount}', label: 'In Progress', color: AppColors.orange),
                      const _StatLine(),
                      _OrderStat(icon: Icons.cancel_outlined, value: '${controller.cancelledCount}', label: 'Cancelled', color: AppColors.red),
                    ],
                  ),
                ),
                const SizedBox(height: 24),
                Text(
                  orders.isEmpty ? 'No orders found' : 'Live backend orders',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 12),
                if (controller.loading && controller.orders.isEmpty)
                  const Center(
                    child: Padding(
                      padding: EdgeInsets.all(32),
                      child: CircularProgressIndicator(color: AppColors.red),
                    ),
                  )
                else if (orders.isEmpty)
                  EmptyStateCard(
                    icon: Icons.inbox_outlined,
                    title: _query.isEmpty ? 'No orders available' : 'No matching orders',
                    message: _query.isEmpty
                        ? 'Assigned backend orders will appear after refresh.'
                        : 'Try a different order number, customer, or phone.',
                    actionLabel: _query.isEmpty ? 'Refresh' : null,
                    onAction: _query.isEmpty ? controller.refreshAll : null,
                  ),
                for (final order in orders) ...[
                  OrderCard(
                    order: order,
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        settings: RouteSettings(name: '/orders/${order.id}'),
                        builder: (_) => OrderDetailsScreen(orderId: order.id),
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                ],
              ],
            ),
          ),
        ],
      ),
    ),
  );
}

  void _setFilter(OrderFilter value) => setState(() => _filter = value);
}

class _FilterTab extends StatelessWidget {
  const _FilterTab({
    required this.label,
    required this.value,
    required this.selected,
    required this.onChanged,
  });

  final String label;
  final OrderFilter value;
  final OrderFilter selected;
  final ValueChanged<OrderFilter> onChanged;

  @override
  Widget build(BuildContext context) {
    final active = value == selected;
    return Expanded(
      child: InkWell(
        onTap: () => onChanged(value),
        borderRadius: BorderRadius.circular(12),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 180),
          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 3),
          decoration: BoxDecoration(
            color: active ? AppColors.softRed : Colors.transparent,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            maxLines: 1,
            style: TextStyle(
              fontSize: 11,
              color: active ? AppColors.red : AppColors.muted,
              fontWeight: active ? FontWeight.w800 : FontWeight.w600,
            ),
          ),
        ),
      ),
    );
  }
}

class _OrderStat extends StatelessWidget {
  const _OrderStat({required this.icon, required this.value, required this.label, required this.color});

  final IconData icon;
  final String value;
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) => Column(
        children: [
          IconBubble(icon: icon, color: color, size: 36),
          const SizedBox(height: 7),
          Text(value, style: TextStyle(color: color, fontSize: 20, fontWeight: FontWeight.w900)),
          const SizedBox(height: 2),
          Text(label, style: const TextStyle(color: AppColors.muted, fontSize: 10)),
        ],
      );
}

class _StatLine extends StatelessWidget {
  const _StatLine();

  @override
  Widget build(BuildContext context) => Container(width: 1, height: 70, color: AppColors.line);
}
