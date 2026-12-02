import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../models/delivery_order.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';

enum EarningPeriod { daily, weekly, monthly }

class EarningsScreen extends StatefulWidget {
  const EarningsScreen({super.key});

  @override
  State<EarningsScreen> createState() => _EarningsScreenState();
}

class _EarningsScreenState extends State<EarningsScreen> {
  EarningPeriod _period = EarningPeriod.daily;

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final now = DateTime.now();
    final todayStart = DateTime(now.year, now.month, now.day);
    final weekStart = todayStart.subtract(Duration(days: todayStart.weekday - 1));
    final monthStart = DateTime(now.year, now.month);
    final nextMonth = DateTime(now.year, now.month + 1);
    final (periodStart, periodEnd) = switch (_period) {
      EarningPeriod.daily => (todayStart, todayStart.add(const Duration(days: 1))),
      EarningPeriod.weekly => (weekStart, weekStart.add(const Duration(days: 7))),
      EarningPeriod.monthly => (monthStart, nextMonth),
    };
    final periodOrders = controller.completedForPeriod(periodStart, periodEnd);
    final periodTotal = controller.earningsForPeriod(periodStart, periodEnd);
    final todayTotal = controller.earningsForPeriod(
      todayStart,
      todayStart.add(const Duration(days: 1)),
    );
    final weekTotal = controller.earningsForPeriod(
      weekStart,
      weekStart.add(const Duration(days: 7)),
    );
    final monthTotal = controller.earningsForPeriod(monthStart, nextMonth);

    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: controller.refreshAll,
        color: AppColors.red,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(20, 20, 20, 30),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Expanded(
                    child: Text(
                      'Earnings',
                      style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900),
                    ),
                  ),
                  IconButton(
                    tooltip: 'Refresh backend earnings',
                    onPressed: controller.loading ? null : controller.refreshAll,
                    icon: const Icon(Icons.refresh_rounded, size: 28),
                  ),
                ],
              ),
              if (controller.errorMessage != null) ...[
                const SizedBox(height: 12),
                ErrorBanner(
                  message: controller.errorMessage!,
                  onRetry: controller.refreshAll,
                ),
              ],
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF07853E), Color(0xFF00A64B)],
                  ),
                  borderRadius: BorderRadius.circular(22),
                ),
                child: Column(
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                "Today's Earnings",
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 18,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                '₹${_formatMoney(todayTotal)}',
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 38,
                                  fontWeight: FontWeight.w900,
                                ),
                              ),
                              const SizedBox(height: 10),
                              Text(
                                '${controller.completedCount} completed backend orders',
                                style: const TextStyle(
                                  color: Colors.white70,
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(
                          width: 120,
                          height: 100,
                          child: Image(
                            image: AssetImage('assets/images/wallet.png'),
                            fit: BoxFit.contain,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 18),
                    Container(
                      padding: const EdgeInsets.symmetric(vertical: 15),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceAround,
                        children: [
                          _TopMetric(
                            icon: Icons.savings_outlined,
                            value: '₹${_formatMoney(controller.totalEarnings)}',
                            label: 'Total',
                            color: AppColors.green,
                          ),
                          const _MetricLine(),
                          _TopMetric(
                            icon: Icons.calendar_today_outlined,
                            value: '₹${_formatMoney(weekTotal)}',
                            label: 'This Week',
                            color: AppColors.blue,
                          ),
                          const _MetricLine(),
                          _TopMetric(
                            icon: Icons.calendar_month_outlined,
                            value: '₹${_formatMoney(monthTotal)}',
                            label: 'This Month',
                            color: AppColors.purple,
                          ),
                          const _MetricLine(),
                          _TopMetric(
                            icon: Icons.bar_chart_rounded,
                            value: '${controller.completedCount}',
                            label: 'Orders',
                            color: AppColors.orange,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              AppCard(
                padding: EdgeInsets.zero,
                child: Column(
                  children: [
                    Row(
                      children: [
                        _PeriodTab(
                          label: 'Daily',
                          value: EarningPeriod.daily,
                          current: _period,
                          onTap: _setPeriod,
                        ),
                        _PeriodTab(
                          label: 'Weekly',
                          value: EarningPeriod.weekly,
                          current: _period,
                          onTap: _setPeriod,
                        ),
                        _PeriodTab(
                          label: 'Monthly',
                          value: EarningPeriod.monthly,
                          current: _period,
                          onTap: _setPeriod,
                        ),
                      ],
                    ),
                    const Divider(height: 1),
                    Padding(
                      padding: const EdgeInsets.all(17),
                      child: Column(
                        children: [
                          Row(
                            children: [
                              const Icon(Icons.calendar_today_outlined, size: 20),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  _periodLabel(now),
                                  style: const TextStyle(fontWeight: FontWeight.w700),
                                ),
                              ),
                              const Text('Total', style: TextStyle(color: AppColors.muted)),
                              const SizedBox(width: 10),
                              MoneyText(periodTotal, color: AppColors.green),
                            ],
                          ),
                          const SizedBox(height: 16),
                          _EarningRow(
                            icon: Icons.delivery_dining_outlined,
                            title: 'Delivery Earnings',
                            subtitle: '${periodOrders.length} completed deliveries',
                            amount: periodTotal,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              AppCard(
                child: Column(
                  children: [
                    const SectionHeader(title: 'Earnings History'),
                    const Divider(),
                    if (periodOrders.isEmpty)
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 24),
                        child: Text(
                          'No completed deliveries in this period.',
                          style: TextStyle(color: AppColors.muted),
                        ),
                      )
                    else
                      for (var i = 0; i < periodOrders.length; i++) ...[
                        _HistoryRow(order: periodOrders[i]),
                        if (i != periodOrders.length - 1) const Divider(height: 24),
                      ],
                  ],
                ),
              ),
              if (controller.completedCount > 0 &&
                  controller.completedOrders.every((order) => order.earning == 0)) ...[
                const SizedBox(height: 18),
                const AppCard(
                  color: Color(0xFFFFF8E8),
                  child: Row(
                    children: [
                      IconBubble(
                        icon: Icons.info_outline_rounded,
                        color: AppColors.orange,
                      ),
                      SizedBox(width: 13),
                      Expanded(
                        child: Text(
                          'Completed orders are live, but the backend has not returned driverEarning or deliveryEarning values yet.',
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  String _periodLabel(DateTime now) => switch (_period) {
        EarningPeriod.daily =>
          '${now.day.toString().padLeft(2, '0')}/${now.month.toString().padLeft(2, '0')}/${now.year}',
        EarningPeriod.weekly => 'Current week',
        EarningPeriod.monthly =>
          '${now.month.toString().padLeft(2, '0')}/${now.year}',
      };

  String _formatMoney(int value) {
    final text = value.toString();
    if (text.length <= 3) return text;
    return '${text.substring(0, text.length - 3)},${text.substring(text.length - 3)}';
  }

  void _setPeriod(EarningPeriod value) => setState(() => _period = value);
}

class _TopMetric extends StatelessWidget {
  const _TopMetric({
    required this.icon,
    required this.value,
    required this.label,
    required this.color,
  });

  final IconData icon;
  final String value;
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: 62,
        child: Column(
          children: [
            Icon(icon, color: color, size: 22),
            const SizedBox(height: 5),
            Text(
              value,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(color: color, fontWeight: FontWeight.w900, fontSize: 12),
            ),
            Text(label, style: const TextStyle(color: AppColors.muted, fontSize: 9)),
          ],
        ),
      );
}

class _MetricLine extends StatelessWidget {
  const _MetricLine();

  @override
  Widget build(BuildContext context) =>
      Container(height: 52, width: 1, color: AppColors.line);
}

class _PeriodTab extends StatelessWidget {
  const _PeriodTab({
    required this.label,
    required this.value,
    required this.current,
    required this.onTap,
  });

  final String label;
  final EarningPeriod value;
  final EarningPeriod current;
  final ValueChanged<EarningPeriod> onTap;

  @override
  Widget build(BuildContext context) {
    final selected = value == current;
    return Expanded(
      child: InkWell(
        onTap: () => onTap(value),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 16),
          decoration: BoxDecoration(
            border: Border(
              bottom: BorderSide(
                color: selected ? AppColors.red : Colors.transparent,
                width: 3,
              ),
            ),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              color: selected ? AppColors.red : AppColors.muted,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
      ),
    );
  }
}

class _EarningRow extends StatelessWidget {
  const _EarningRow({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.amount,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final int amount;

  @override
  Widget build(BuildContext context) => Row(
        children: [
          IconBubble(icon: icon, color: AppColors.green, size: 38),
          const SizedBox(width: 11),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
                Text(
                  subtitle,
                  style: const TextStyle(color: AppColors.muted, fontSize: 12),
                ),
              ],
            ),
          ),
          MoneyText(amount, size: 16),
        ],
      );
}

class _HistoryRow extends StatelessWidget {
  const _HistoryRow({required this.order});

  final DeliveryOrder order;

  @override
  Widget build(BuildContext context) => Row(
        children: [
          const IconBubble(
            icon: Icons.savings_outlined,
            color: AppColors.green,
            size: 38,
          ),
          const SizedBox(width: 11),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Order #${order.id}',
                  style: const TextStyle(fontWeight: FontWeight.w800),
                ),
                Text(
                  [
                    if (order.time.isNotEmpty) order.time,
                    if (order.cylinderWeight.isNotEmpty) order.cylinderWeight,
                  ].join(' • '),
                  style: const TextStyle(color: AppColors.muted, fontSize: 12),
                ),
              ],
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              MoneyText(order.earning, size: 15),
              const SizedBox(height: 3),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                decoration: BoxDecoration(
                  color: AppColors.softGreen,
                  borderRadius: BorderRadius.circular(99),
                ),
                child: const Text(
                  'Completed',
                  style: TextStyle(
                    color: AppColors.green,
                    fontSize: 9,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ],
          ),
        ],
      );
}
