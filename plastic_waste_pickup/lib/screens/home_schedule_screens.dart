import 'package:flutter/material.dart';

import '../core/app_routes.dart';
import '../core/app_state.dart';
import '../core/app_theme.dart';
import '../models/pickup.dart';
import '../services/app_notification_service.dart';
import '../services/outside_notification/outside_notification.dart';
import '../widgets/common.dart';
import '../widgets/in_app_notification_banner.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({
    super.key,
    required this.appState,
    required this.onOpenSchedule,
  });

  final AppState appState;
  final VoidCallback onOpenSchedule;

  @override
  Widget build(BuildContext context) {
    final schedule = appState.todayPickups.take(4).toList();
    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: () => appState.fetchPickups(),
        child: CustomScrollView(
          slivers: [
            SliverPadding(
              padding: const EdgeInsets.fromLTRB(18, 13, 18, 115),
              sliver: SliverList(
                delegate: SliverChildListDelegate([
                  _HomeHeader(appState: appState),
                  FutureBuilder<bool>(
                    future: OutsideNotification.isPermissionGranted(),
                    builder: (context, snapshot) {
                      if (snapshot.data == true) return const SizedBox.shrink();
                      return Padding(
                        padding: const EdgeInsets.only(top: 14),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                          decoration: BoxDecoration(
                            color: const Color(0xFFE8F5E9),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(color: AppColors.greenSoft),
                          ),
                          child: Row(
                            children: [
                              const Icon(Icons.notifications_active_rounded, color: AppColors.green, size: 22),
                              const SizedBox(width: 10),
                              const Expanded(
                                child: Text(
                                  'Enable notifications to receive instant pickup alerts.',
                                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.greenDark),
                                ),
                              ),
                              ElevatedButton(
                                onPressed: () async {
                                  await OutsideNotification.requestPermission();
                                  (context as Element).markNeedsBuild();
                                },
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: AppColors.green,
                                  foregroundColor: Colors.white,
                                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                                  minimumSize: Size.zero,
                                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                ),
                                child: const Text('Enable', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                  if (appState.isLoading)
                    const Padding(
                      padding: EdgeInsets.only(top: 8, bottom: 8),
                      child: LinearProgressIndicator(color: AppColors.green),
                    ),
                  const SizedBox(height: 22),
                  _TargetCard(appState: appState),
                const SizedBox(height: 24),
                SectionHeading(
                  title: "Today's Schedule",
                  action: 'View Map',
                  onAction: () => Navigator.of(context).pushNamed(
                    AppRoutes.mapNavigation,
                    arguments: appState.activePickup,
                  ),
                ),
                const SizedBox(height: 8),
                ...schedule.map(
                  (pickup) => Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: PickupCard(
                      pickup: pickup,
                      showId: false,
                      onTap: () => Navigator.of(context).pushNamed(
                        AppRoutes.pickupDetails,
                        arguments: pickup,
                      ),
                      onCall: () => showAppSnackBar(
                        context,
                        'Calling ${pickup.customer}…',
                        icon: Icons.call_outlined,
                      ),
                      onNavigate: () => Navigator.of(context).pushNamed(
                        AppRoutes.mapNavigation,
                        arguments: pickup,
                      ),
                      onStart: pickup.status == PickupStatus.inProgress
                          ? () => Navigator.of(context).pushNamed(
                                AppRoutes.startPickup,
                                arguments: pickup,
                              )
                          : null,
                    ),
                  ),
                ),
                Align(
                  alignment: Alignment.center,
                  child: TextButton.icon(
                    onPressed: onOpenSchedule,
                    icon: const Icon(Icons.calendar_month_outlined),
                    label: const Text('View full schedule'),
                  ),
                ),
                const SizedBox(height: 8),
                _TodaySummary(appState: appState),
                const SizedBox(height: 15),
                EcoBanner(
                  title: 'Keep it up, ${appState.agentFirstName}!',
                  subtitle: "You're doing great. Every kilogram counts!",
                  action: 'View Performance',
                  onAction: () => Navigator.of(context).pushNamed(AppRoutes.performance),
                ),
              ]),
            ),
          ),
        ],
      ),
    ),
  );
  }
}

class _HomeHeader extends StatelessWidget {
  const _HomeHeader({required this.appState});

  final AppState appState;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            IconButton(
              onPressed: () => showAppSnackBar(
                context,
                'Use the bottom navigation to open each section.',
                icon: Icons.menu_rounded,
              ),
              icon: const Icon(Icons.menu_rounded),
              tooltip: 'Menu',
            ),
            const Spacer(),
            ValueListenableBuilder<int>(
              valueListenable: AppNotificationService.instance.unreadCount,
              builder: (context, unread, _) {
                return Stack(
                  children: [
                    IconButton(
                      onPressed: () {
                        OutsideNotification.requestPermission();
                        AppNotificationService.instance.markAllAsRead();
                        Navigator.of(context).pushNamed(AppRoutes.notifications);
                      },
                      icon: const Icon(Icons.notifications_none_rounded, size: 28),
                      tooltip: 'Notifications',
                    ),
                    if (unread > 0)
                      Positioned(
                        right: 8,
                        top: 8,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                          decoration: BoxDecoration(
                            color: AppColors.red,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          constraints: const BoxConstraints(minWidth: 16, minHeight: 16),
                          child: Text(
                            '$unread',
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                            ),
                            textAlign: TextAlign.center,
                          ),
                        ),
                      ),
                  ],
                );
              },
            ),
            const SizedBox(width: 6),
            const CircleAvatar(
              radius: 25,
              backgroundColor: AppColors.greenSoft,
              child: Icon(Icons.person_rounded, color: AppColors.green, size: 32),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Good Morning, ${appState.agentName.split(' ').first} 👋',
                    style: Theme.of(context).textTheme.headlineMedium,
                  ),
                  const SizedBox(height: 5),
                  Text(
                    "Let's collect plastic & make our city cleaner!",
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(width: 10),
            InkWell(
              onTap: () {
                final changed = appState.toggleOnline();
                if (!changed) {
                  showAppSnackBar(
                    context,
                    'Complete or transfer the active pickup before going offline.',
                    icon: Icons.info_outline,
                  );
                } else {
                  showAppSnackBar(
                    context,
                    appState.isOnline
                        ? 'You are online and can receive pickups.'
                        : 'You are now offline.',
                    icon: appState.isOnline
                        ? Icons.wifi_rounded
                        : Icons.wifi_off_rounded,
                  );
                }
              },
              borderRadius: BorderRadius.circular(20),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                decoration: BoxDecoration(
                  color: appState.isOnline
                      ? AppColors.greenSoft
                      : const Color(0xFFF0F1F2),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    CircleAvatar(
                      radius: 5,
                      backgroundColor:
                          appState.isOnline ? AppColors.green : AppColors.muted,
                    ),
                    const SizedBox(width: 6),
                    Text(
                      appState.isOnline ? 'Online' : 'Offline',
                      style: TextStyle(
                        color: appState.isOnline
                            ? AppColors.greenDark
                            : AppColors.muted,
                        fontSize: 12,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _TargetCard extends StatelessWidget {
  const _TargetCard({required this.appState});
  final AppState appState;

  @override
  Widget build(BuildContext context) {
    double completedKg = 0;
    for (final p in appState.todayPickups) {
      if (p.status == PickupStatus.completed) {
        final wStr = p.actualWeight ?? p.expectedWeight;
        final val = double.tryParse(wStr.replaceAll(RegExp(r'[^0-9.]'), '')) ?? 0;
        completedKg += val;
      }
    }
    const double targetKg = 50.0;
    final double pct = targetKg > 0 ? (completedKg / targetKg).clamp(0.0, 1.0) : 0.0;
    final int pctInt = (pct * 100).round();
    final int pointsToday = appState.todayPickups.fold(0, (sum, p) => sum + p.points);

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 14),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF0C7139), Color(0xFF108848)],
        ),
        borderRadius: BorderRadius.circular(19),
        boxShadow: const [
          BoxShadow(
            color: Color(0x330B7A3B),
            blurRadius: 18,
            offset: Offset(0, 8),
          ),
        ],
      ),
      child: Row(
        children: [
          const Expanded(
            child: _TargetMetric(
              icon: Icons.scale_outlined,
              label: "Today's Target",
              value: '50 kg',
            ),
          ),
          Container(height: 46, width: 1, color: const Color(0x33FFFFFF)),
          Expanded(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                SizedBox(
                  width: 38,
                  height: 38,
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      CircularProgressIndicator(
                        value: pct,
                        strokeWidth: 5,
                        color: AppColors.amber,
                        backgroundColor: const Color(0x33FFFFFF),
                      ),
                      Text(
                        '$pctInt%',
                        style: Theme.of(context)
                            .textTheme
                            .labelLarge
                            ?.copyWith(color: Colors.white, fontSize: 10),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 5),
                Flexible(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Progress',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(color: Color(0xFFDCF3E4), fontSize: 11),
                      ),
                      FittedBox(
                        fit: BoxFit.scaleDown,
                        child: Text(
                          '${completedKg.toStringAsFixed(1).replaceAll('.0', '')} kg',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 18,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          Container(height: 46, width: 1, color: const Color(0x33FFFFFF)),
          Expanded(
            child: _TargetMetric(
              icon: Icons.star_rounded,
              iconColor: AppColors.amber,
              label: 'Points',
              value: '$pointsToday',
            ),
          ),
        ],
      ),
    );
  }
}

class _TargetMetric extends StatelessWidget {
  const _TargetMetric({
    required this.icon,
    required this.label,
    required this.value,
    this.iconColor = Colors.white,
  });

  final IconData icon;
  final String label;
  final String value;
  final Color iconColor;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, color: iconColor, size: 20),
            const SizedBox(width: 5),
            Flexible(
              child: Text(label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(color: Color(0xFFDCF3E4), fontSize: 11)),
            ),
          ],
        ),
        const SizedBox(height: 4),
        Text(
          value,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 20,
            fontWeight: FontWeight.w800,
          ),
        ),
      ],
    );
  }
}

class _TodaySummary extends StatelessWidget {
  const _TodaySummary({required this.appState});
  final AppState appState;

  @override
  Widget build(BuildContext context) {
    double completedKg = 0;
    for (final p in appState.todayPickups) {
      if (p.status == PickupStatus.completed) {
        final wStr = p.actualWeight ?? p.expectedWeight;
        final val = double.tryParse(wStr.replaceAll(RegExp(r'[^0-9.]'), '')) ?? 0;
        completedKg += val;
      }
    }

    return SoftCard(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 17),
      child: Row(
        children: [
          Expanded(
            child: _SummaryItem(
              icon: Icons.scale_rounded,
              label: 'Collected Today',
              value: '${completedKg.toStringAsFixed(1).replaceAll('.0', '')} kg',
              color: AppColors.green,
            ),
          ),
          Container(height: 52, width: 1, color: AppColors.line),
          Expanded(
            child: _SummaryItem(
              icon: Icons.route_rounded,
              label: 'Total Trips',
              value: '${appState.completedToday} / ${appState.todayPickups.length}',
              color: AppColors.blue,
            ),
          ),
          Container(height: 52, width: 1, color: AppColors.line),
          Expanded(
            child: _SummaryItem(
              icon: Icons.emoji_events_rounded,
              label: 'Total Points',
              value: '${appState.totalPoints}',
              color: AppColors.amber,
            ),
          ),
        ],
      ),
    );
  }
}

class _SummaryItem extends StatelessWidget {
  const _SummaryItem({
    required this.icon,
    required this.label,
    required this.value,
    required this.color,
  });

  final IconData icon;
  final String label;
  final String value;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Icon(icon, color: color, size: 25),
        const SizedBox(height: 7),
        Text(label,
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 10)),
        const SizedBox(height: 2),
        Text(value,
            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 17)),
      ],
    );
  }
}

class ScheduleScreen extends StatefulWidget {
  const ScheduleScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<ScheduleScreen> createState() => _ScheduleScreenState();
}

class _ScheduleScreenState extends State<ScheduleScreen> {
  int _period = 0;

  String _monthName(int m) {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[(m - 1) % 12];
  }

  List<Pickup> get _items {
    final now = DateTime.now();
    return switch (_period) {
      0 => widget.appState.pickups
          .where((item) =>
              item.date.day == now.day &&
              item.date.month == now.month &&
              item.date.year == now.year)
          .toList(),
      1 => widget.appState.pickups
          .where((item) => item.date.difference(now).inDays.abs() <= 7)
          .toList(),
      _ => widget.appState.pickups,
    };
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      bottom: false,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(18, 13, 18, 8),
            child: Row(
              children: [
                const SizedBox(width: 44),
                Expanded(
                  child: Text('My Schedule',
                      textAlign: TextAlign.center,
                      style: Theme.of(context)
                          .textTheme
                          .headlineMedium
                          ?.copyWith(color: AppColors.greenDark)),
                ),
                IconButton.outlined(
                  onPressed: () => showAppSnackBar(context, 'Calendar opened'),
                  icon: const Icon(Icons.calendar_month_outlined),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
            child: Row(
              children: List.generate(3, (index) {
                const labels = ['Today', 'This Week', 'This Month'];
                final selected = _period == index;
                return Expanded(
                  child: Padding(
                    padding: EdgeInsets.only(left: index == 0 ? 0 : 8),
                    child: InkWell(
                      onTap: () => setState(() => _period = index),
                      borderRadius: BorderRadius.circular(12),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 180),
                        padding: const EdgeInsets.symmetric(vertical: 13),
                        decoration: BoxDecoration(
                          color: selected ? AppColors.green : Colors.white,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: selected ? AppColors.green : AppColors.line,
                          ),
                        ),
                        child: Text(
                          labels[index],
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: selected ? Colors.white : AppColors.ink,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(18, 4, 18, 118),
              children: [
                SoftCard(
                  padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 13),
                  child: Row(
                    children: [
                      const Icon(Icons.calendar_month_rounded,
                          color: AppColors.green),
                      const SizedBox(width: 10),
                      Text(
                        _period == 0
                            ? '${DateTime.now().day} ${_monthName(DateTime.now().month)} ${DateTime.now().year}'
                            : _period == 1
                                ? 'This Week'
                                : '${_monthName(DateTime.now().month)} ${DateTime.now().year}',
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                      const Spacer(),
                      Text(
                        '${_items.length} Pickups',
                        style: const TextStyle(
                          color: AppColors.green,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                if (_items.isEmpty)
                  const EmptyState(
                    icon: Icons.event_available_rounded,
                    title: 'No pickups planned',
                    message: 'New assignments will appear here.',
                  )
                else
                  ..._items.map(
                    (pickup) => Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: PickupCard(
                        pickup: pickup,
                        onTap: () => Navigator.of(context).pushNamed(
                          AppRoutes.pickupDetails,
                          arguments: pickup,
                        ),
                        onCall: () => showAppSnackBar(
                            context, 'Calling ${pickup.customer}…',
                            icon: Icons.call_outlined),
                        onNavigate: () => Navigator.of(context).pushNamed(
                          AppRoutes.mapNavigation,
                          arguments: pickup,
                        ),
                        onStart: pickup.status == PickupStatus.inProgress
                            ? () => Navigator.of(context).pushNamed(
                                  AppRoutes.startPickup,
                                  arguments: pickup,
                                )
                            : null,
                      ),
                    ),
                  ),
                const SizedBox(height: 8),
                const EcoBanner(
                  title: 'Your schedule is ready',
                  subtitle: 'Complete every pickup safely and on time.',
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key, this.appState});

  final AppState? appState;

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  final Set<String> _read = {};

  List<({IconData icon, String title, String body, String time, String id})> _buildNotifications() {
    final list = <({IconData icon, String title, String body, String time, String id})>[];

    // 1. Live historical notifications dispatched during app session
    for (final notif in AppNotificationService.instance.history) {
      IconData icon = Icons.notifications_active_rounded;
      switch (notif.type) {
        case InAppNotificationType.success:
          icon = Icons.check_circle_rounded;
          break;
        case InAppNotificationType.warning:
          icon = Icons.warning_amber_rounded;
          break;
        case InAppNotificationType.pickup:
          icon = Icons.recycling_rounded;
          break;
        case InAppNotificationType.info:
        default:
          icon = Icons.notifications_active_rounded;
          break;
      }

      final diff = DateTime.now().difference(notif.timestamp);
      String timeStr = 'Just now';
      if (diff.inMinutes >= 60) {
        timeStr = '${diff.inHours}h ago';
      } else if (diff.inMinutes >= 1) {
        timeStr = '${diff.inMinutes}m ago';
      }

      list.add((
        icon: icon,
        title: notif.title,
        body: notif.message,
        time: timeStr,
        id: notif.id,
      ));
    }

    // 2. Active status notifications from assigned pickups
    final pickups = widget.appState?.pickups ?? [];
    for (final p in pickups) {
      final id = p.displayId;
      switch (p.status) {
        case PickupStatus.upcoming:
          list.add((
            icon: Icons.add_task_rounded,
            title: 'New Pickup Assigned: #$id',
            body: '${p.customer} • ${p.wasteType} (${p.expectedWeight}) at ${p.address}',
            time: p.time,
            id: 'up-$id',
          ));
          break;
        case PickupStatus.inProgress:
          list.add((
            icon: Icons.local_shipping_outlined,
            title: 'Pickup In Progress: #$id',
            body: 'Navigating to ${p.customer} (${p.address})',
            time: 'Active now',
            id: 'prog-$id',
          ));
          break;
        case PickupStatus.completed:
          list.add((
            icon: Icons.check_circle_outline_rounded,
            title: 'Pickup Completed: #$id',
            body: '${p.actualWeight ?? p.expectedWeight} of ${p.wasteType} collected. +₹${p.earnings.toStringAsFixed(0)} (+${p.points} pts)',
            time: 'Completed',
            id: 'done-$id',
          ));
          break;
        case PickupStatus.cancelled:
        case PickupStatus.failed:
          list.add((
            icon: Icons.warning_amber_rounded,
            title: 'Pickup ${p.status == PickupStatus.cancelled ? "Cancelled" : "Failed"}: #$id',
            body: p.cancelReason ?? 'Could not collect waste from customer location.',
            time: 'Cancelled',
            id: 'fail-$id',
          ));
          break;
      }
    }

    if (list.isEmpty) {
      list.addAll([
        (
          icon: Icons.add_task_rounded,
          title: 'Welcome to Aazhyorin Eco Collector',
          body: 'Your plastic waste pickup agent profile is active and ready to receive bookings.',
          time: 'Just now',
          id: 'welcome-0',
        ),
        (
          icon: Icons.eco_rounded,
          title: 'EcoFuel Incentive Bonus',
          body: 'Earn ₹25 additional incentive for every 20kg of sorted PET plastics collected today.',
          time: 'Today',
          id: 'bonus-1',
        ),
      ]);
    }

    return list;
  }

  @override
  Widget build(BuildContext context) {
    final items = _buildNotifications();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          TextButton(
            onPressed: () => setState(() => _read.addAll(items.map((i) => i.id))),
            child: const Text('Read all'),
          ),
        ],
      ),
      body: items.isEmpty
          ? const Center(
              child: Text('No notifications right now.'),
            )
          : ListView.separated(
              padding: pagePadding,
              itemCount: items.length,
              separatorBuilder: (_, __) => const SizedBox(height: 11),
              itemBuilder: (context, index) {
                final item = items[index];
                final read = _read.contains(item.id);
                return SoftCard(
                  color: read ? Colors.white : AppColors.greenPale,
                  onTap: () => setState(() => _read.add(item.id)),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      IconBubble(item.icon),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    item.title,
                                    style: Theme.of(context).textTheme.titleMedium,
                                  ),
                                ),
                                if (!read)
                                  const CircleAvatar(
                                    backgroundColor: AppColors.green,
                                    radius: 4,
                                  ),
                              ],
                            ),
                            const SizedBox(height: 4),
                            Text(
                              item.body,
                              style: Theme.of(context).textTheme.bodyMedium,
                            ),
                            const SizedBox(height: 7),
                            Text(
                              item.time,
                              style: const TextStyle(
                                color: AppColors.green,
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
    );
  }
}

class PerformanceScreenPreview extends StatelessWidget {
  const PerformanceScreenPreview({super.key, required this.appState});

  final AppState appState;

  @override
  Widget build(BuildContext context) {
    final completedPickups = appState.pickups
        .where((p) => p.status == PickupStatus.completed)
        .toList();
    final completedCount = completedPickups.length;
    final totalKg = completedPickups.fold(0.0, (sum, p) {
      final actVal = double.tryParse((p.actualWeight ?? '').replaceAll(RegExp(r'[^0-9.]'), ''));
      if (actVal != null && actVal > 0) return sum + actVal;
      final expVal = double.tryParse(p.expectedWeight.replaceAll(RegExp(r'[^0-9.]'), ''));
      return sum + (expVal ?? 0.0);
    });
    final city = appState.activePartnerApplication?['city'] ?? 'Chennai';
    final rating = (appState.activePartnerApplication?['rating'] ?? 5.0).toString();

    return Scaffold(
      appBar: AppBar(title: const Text('Monthly Performance')),
      body: ListView(
        padding: pagePadding,
        children: [
          EcoBanner(
            icon: Icons.emoji_events_rounded,
            title: 'Operational Hub: $city',
            subtitle: '$completedCount verified pickups recorded live in backend.',
          ),
          const SizedBox(height: 16),
          SoftCard(
            child: Row(
              children: [
                Expanded(
                    child: MetricTile(
                        icon: Icons.check_circle_outline,
                        value: '$completedCount',
                        label: 'Completed')),
                Expanded(
                    child: MetricTile(
                        icon: Icons.scale_outlined,
                        value: '${totalKg.toStringAsFixed(1)} kg',
                        label: 'Collected')),
                Expanded(
                    child: MetricTile(
                        icon: Icons.star_rounded,
                        value: rating,
                        label: 'Rating')),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
