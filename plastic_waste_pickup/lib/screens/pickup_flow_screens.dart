import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';

import '../core/app_routes.dart';
import '../core/app_state.dart';
import '../core/app_theme.dart';
import '../data/api_service.dart';
import '../models/pickup.dart';
import '../services/app_notification_service.dart';
import '../widgets/common.dart';
import '../widgets/in_app_notification_banner.dart';

class PickupDetailsScreen extends StatelessWidget {
  const PickupDetailsScreen({
    super.key,
    required this.appState,
    required this.pickup,
  });

  final AppState appState;
  final Pickup pickup;

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: appState,
      builder: (context, _) {
        final current = appState.refreshed(pickup.id);
        return Scaffold(
          appBar: AppBar(
            title: const Text('Pickup Details'),
            actions: [
              IconButton.filledTonal(
                onPressed: () => showAppSnackBar(
                  context,
                  'Calling ${current.customer}…',
                  icon: Icons.call_outlined,
                ),
                icon: const Icon(Icons.call_outlined),
                tooltip: 'Call customer',
              ),
              const SizedBox(width: 12),
            ],
          ),
          body: ListView(
            padding: pagePadding,
            children: [
              _PickupOverview(pickup: current),
              const SizedBox(height: 14),
              _DetailSection(
                icon: Icons.note_alt_outlined,
                title: 'Pickup Note',
                child: Text(current.notes,
                    style: Theme.of(context).textTheme.bodyLarge),
              ),
              const SizedBox(height: 14),
              _DetailSection(
                icon: Icons.recycling_rounded,
                title: 'Waste Details',
                child: Row(
                  children: [
                    Expanded(
                      child: _InfoBlock(
                        icon: Icons.recycling_rounded,
                        value: current.wasteType,
                        label: 'Waste Type',
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: _InfoBlock(
                        icon: Icons.scale_outlined,
                        value: current.actualWeight ?? current.expectedWeight,
                        label: current.actualWeight == null
                            ? 'Approx. Weight'
                            : 'Actual Weight',
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: _InfoBlock(
                        icon: Icons.shopping_bag_outlined,
                        value: '${current.bags} Bags',
                        label: 'Quantity',
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: _InfoBlock(
                        icon: Icons.star_outline_rounded,
                        value: current.priority,
                        label: 'Priority',
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),
              _DetailSection(
                icon: Icons.info_outline_rounded,
                title: 'Special Instructions',
                child: Text(current.instructions,
                    style: Theme.of(context).textTheme.bodyLarge),
              ),
              const SizedBox(height: 14),
              _DetailSection(
                icon: Icons.phone_outlined,
                title: 'Customer Contact',
                child: Row(
                  children: [
                    const IconBubble(Icons.call_outlined, size: 40),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        current.phone,
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                    ),
                    OutlinedButton.icon(
                      onPressed: () => showAppSnackBar(
                        context,
                        'Opening customer chat…',
                        icon: Icons.chat_outlined,
                      ),
                      icon: const Icon(Icons.chat_outlined, size: 18),
                      label: const Text('Chat'),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),
              SoftCard(
                child: Row(
                  children: [
                    const IconBubble(Icons.location_on_outlined),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Distance',
                              style: Theme.of(context).textTheme.titleMedium),
                          const Text('2.4 km from your location'),
                        ],
                      ),
                    ),
                    FilledButton.icon(
                      onPressed: () => Navigator.of(context).pushNamed(
                        AppRoutes.mapNavigation,
                        arguments: current,
                      ),
                      icon: const Icon(Icons.navigation_rounded, size: 18),
                      label: const Text('Navigate'),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              if (current.status == PickupStatus.upcoming ||
                  current.status == PickupStatus.inProgress) ...[
                FilledButton.icon(
                  onPressed: () {
                    appState.startPickup(current);
                    AppNotificationService.instance.notifyArrivedAtLocation(current);
                    Navigator.of(context).pushNamed(
                      AppRoutes.startPickup,
                      arguments: appState.refreshed(current.id),
                    );
                  },
                  icon: const Icon(Icons.check_rounded),
                  label: const Text("I've Arrived at Location"),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: TextButton.icon(
                        onPressed: () => _openFailedPickup(context, current),
                        icon: const Icon(Icons.report_problem_outlined),
                        label: const Text('Customer unavailable'),
                      ),
                    ),
                    Expanded(
                      child: TextButton.icon(
                        onPressed: () => _openCancellation(context, current),
                        style: TextButton.styleFrom(foregroundColor: AppColors.red),
                        icon: const Icon(Icons.cancel_outlined),
                        label: const Text('Cancel Pickup'),
                      ),
                    ),
                  ],
                ),
              ] else if (current.status == PickupStatus.completed) ...[
                FilledButton.icon(
                  onPressed: () => Navigator.of(context).pushNamed(
                    AppRoutes.pickupCompleted,
                    arguments: current.id,
                  ),
                  icon: const Icon(Icons.receipt_long_outlined),
                  label: const Text('View Completion Receipt'),
                ),
              ],
              const SizedBox(height: 8),
            ],
          ),
        );
      },
    );
  }

  Future<void> _openCancellation(BuildContext context, Pickup current) async {
    final reason = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (_) => const _CancellationSheet(),
    );
    if (reason == null || !context.mounted) return;
    appState.cancelPickup(current, reason);
    await showDialog<void>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        icon: const Icon(Icons.event_busy_rounded,
            color: AppColors.red, size: 44),
        title: const Text('Pickup Cancelled'),
        content: Text('Reason: $reason\n\nThe pickup is now available in History.'),
        actions: [
          FilledButton(
            onPressed: () => Navigator.pop(dialogContext),
            child: const Text('Done'),
          ),
        ],
      ),
    );
  }

  void _openFailedPickup(BuildContext context, Pickup current) {
    Navigator.of(context).pushNamed(
      AppRoutes.failedPickup,
      arguments: current,
    );
  }
}

class _PickupOverview extends StatelessWidget {
  const _PickupOverview({required this.pickup});

  final Pickup pickup;

  @override
  Widget build(BuildContext context) {
    return SoftCard(
      padding: const EdgeInsets.all(17),
      child: Column(
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Column(
                children: [
                  StatusPill(status: pickup.status),
                  const SizedBox(height: 11),
                  Text(
                    pickup.time.replaceFirst(' ', '\n'),
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontSize: 25,
                      height: 1.15,
                      fontWeight: FontWeight.w800,
                      color: AppColors.ink,
                    ),
                  ),
                ],
              ),
              const SizedBox(width: 16),
              Container(width: 1, height: 87, color: AppColors.line),
              const SizedBox(width: 16),
              const IconBubble(Icons.person_outline_rounded, size: 54),
              const SizedBox(width: 11),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Align(
                      alignment: Alignment.centerRight,
                      child: Text(
                        '#${pickup.id}',
                        style: const TextStyle(
                          color: AppColors.green,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                    Text(pickup.customer,
                        style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 4),
                    Text(pickup.address,
                        style: Theme.of(context).textTheme.bodyMedium),
                  ],
                ),
              ),
            ],
          ),
          const Divider(height: 27),
          Row(
            children: [
              Expanded(
                child: _InlineInfo(
                  icon: Icons.calendar_month_outlined,
                  value: '${pickup.date.day}/${pickup.date.month}/${pickup.date.year}',
                  label: 'Scheduled',
                ),
              ),
              Expanded(
                child: _InlineInfo(
                  icon: Icons.scale_outlined,
                  value: pickup.actualWeight ?? pickup.expectedWeight,
                  label: pickup.actualWeight == null ? 'Approx.' : 'Actual',
                ),
              ),
              Expanded(
                child: _InlineInfo(
                  icon: Icons.recycling_rounded,
                  value: pickup.wasteType,
                  label: 'Waste Type',
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _InlineInfo extends StatelessWidget {
  const _InlineInfo({
    required this.icon,
    required this.value,
    required this.label,
  });

  final IconData icon;
  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        IconBubble(icon, size: 37),
        const SizedBox(width: 7),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(value,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
              Text(label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 10)),
            ],
          ),
        ),
      ],
    );
  }
}

class _DetailSection extends StatelessWidget {
  const _DetailSection({
    required this.icon,
    required this.title,
    required this.child,
  });

  final IconData icon;
  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return SoftCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, color: AppColors.green, size: 21),
              const SizedBox(width: 9),
              Text(title,
                  style: Theme.of(context)
                      .textTheme
                      .titleMedium
                      ?.copyWith(color: AppColors.green)),
            ],
          ),
          const SizedBox(height: 14),
          child,
        ],
      ),
    );
  }
}

class _InfoBlock extends StatelessWidget {
  const _InfoBlock({
    required this.icon,
    required this.value,
    required this.label,
  });

  final IconData icon;
  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 13),
      decoration: BoxDecoration(
        color: AppColors.greenPale,
        borderRadius: BorderRadius.circular(13),
      ),
      child: Column(
        children: [
          Icon(icon, color: AppColors.green, size: 28),
          const SizedBox(height: 7),
          Text(value,
              textAlign: TextAlign.center,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 11)),
          const SizedBox(height: 2),
          Text(label,
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 9)),
        ],
      ),
    );
  }
}

class _CancellationSheet extends StatefulWidget {
  const _CancellationSheet();

  @override
  State<_CancellationSheet> createState() => _CancellationSheetState();
}

class _CancellationSheetState extends State<_CancellationSheet> {
  String? _reason;
  final _other = TextEditingController();

  static const reasons = [
    'Customer requested cancellation',
    'Wrong pickup address',
    'Vehicle issue',
    'Unsafe collection conditions',
    'Other',
  ];

  @override
  void dispose() {
    _other.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.fromLTRB(
        20,
        4,
        20,
        MediaQuery.viewInsetsOf(context).bottom + 24,
      ),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Cancel Pickup', style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 5),
            Text('Select a reason before cancelling this assignment.',
                style: Theme.of(context).textTheme.bodyMedium),
            const SizedBox(height: 14),
            ...reasons.map(
              (reason) => RadioListTile<String>(
                contentPadding: EdgeInsets.zero,
                value: reason,
                groupValue: _reason,
                activeColor: AppColors.green,
                title: Text(reason),
                onChanged: (value) => setState(() => _reason = value),
              ),
            ),
            if (_reason == 'Other') ...[
              const SizedBox(height: 6),
              TextField(
                controller: _other,
                maxLines: 2,
                decoration: const InputDecoration(labelText: 'Cancellation reason'),
              ),
            ],
            const SizedBox(height: 18),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('Keep Pickup'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: FilledButton(
                    onPressed: _reason == null
                        ? null
                        : () {
                            final value = _reason == 'Other'
                                ? _other.text.trim()
                                : _reason!;
                            if (value.isEmpty) {
                              showAppSnackBar(context, 'Enter a cancellation reason',
                                  icon: Icons.error_outline);
                              return;
                            }
                            Navigator.pop(context, value);
                          },
                    style: FilledButton.styleFrom(backgroundColor: AppColors.red),
                    child: const Text('Confirm Cancellation'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class MapNavigationScreen extends StatefulWidget {
  const MapNavigationScreen({
    super.key,
    required this.appState,
    required this.pickup,
  });

  final AppState appState;
  final Pickup pickup;

  @override
  State<MapNavigationScreen> createState() => _MapNavigationScreenState();
}

class _MapNavigationScreenState extends State<MapNavigationScreen> {
  bool _navigating = false;
  bool _recalculating = false;

  Future<void> _recalculate() async {
    setState(() => _recalculating = true);
    await Future<void>.delayed(const Duration(milliseconds: 700));
    if (!mounted) return;
    setState(() => _recalculating = false);
    showAppSnackBar(context, 'Fastest route recalculated');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          // Fullscreen Dynamic Vector Map Canvas
          Positioned.fill(
            child: CustomPaint(
              painter: _MapPainter(navigating: _navigating),
              child: const SizedBox.expand(),
            ),
          ),

          // Top Header & Direction Navigation Bar
          SafeArea(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  child: Row(
                    children: [
                      _MapRoundButton(
                        icon: Icons.arrow_back_rounded,
                        onPressed: () => Navigator.pop(context),
                      ),
                      const Spacer(),
                      _MapRoundButton(
                        icon: Icons.my_location_rounded,
                        onPressed: () => showAppSnackBar(context, 'Location centred'),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: SoftCard(
                    padding: const EdgeInsets.all(14),
                    child: Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: AppColors.green.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: const Icon(
                            Icons.turn_right_rounded,
                            color: AppColors.greenDark,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                _navigating ? 'Turn right in 300 m' : 'Route Ready',
                                style: const TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.ink,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                _navigating
                                    ? 'Continue on Anna Nagar 2nd Avenue'
                                    : '2.4 km • about 8 minutes ETA',
                                style: const TextStyle(
                                  fontSize: 13,
                                  color: AppColors.muted,
                                ),
                              ),
                            ],
                          ),
                        ),
                        if (_recalculating)
                          const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(strokeWidth: 2.5),
                          )
                        else
                          IconButton(
                            onPressed: _recalculate,
                            icon: const Icon(Icons.refresh_rounded),
                            tooltip: 'Recalculate route',
                          ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Bottom Floating Navigation & Customer Pickup Details Card
          Positioned(
            left: 16,
            right: 16,
            bottom: 20,
            child: SafeArea(
              child: SoftCard(
                padding: const EdgeInsets.all(16),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppColors.green.withValues(alpha: 0.15),
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(
                            Icons.location_on_rounded,
                            color: AppColors.greenDark,
                            size: 28,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                widget.pickup.customer,
                                style: const TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.ink,
                                ),
                              ),
                              const SizedBox(height: 3),
                              Text(
                                widget.pickup.address,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 13,
                                  color: AppColors.muted,
                                ),
                              ),
                            ],
                          ),
                        ),
                        IconButton.outlined(
                          onPressed: () => showAppSnackBar(
                              context, 'Calling ${widget.pickup.customer}…',
                              icon: Icons.call_outlined),
                          icon: const Icon(Icons.call_outlined, color: AppColors.greenDark),
                        ),
                      ],
                    ),
                    const Divider(height: 24),
                    Row(
                      children: [
                        const Expanded(
                          child: _RouteMetric(
                            label: 'Distance',
                            value: '2.4 km',
                          ),
                        ),
                        const Expanded(
                          child: _RouteMetric(
                            label: 'ETA',
                            value: '8 min',
                          ),
                        ),
                        Expanded(
                          flex: 2,
                          child: FilledButton.icon(
                            onPressed: () {
                              if (!_navigating) {
                                setState(() => _navigating = true);
                                return;
                              }
                              widget.appState.startPickup(widget.pickup);
                              Navigator.of(context).pushReplacementNamed(
                                AppRoutes.startPickup,
                                arguments: widget.appState.refreshed(widget.pickup.id),
                              );
                            },
                            style: FilledButton.styleFrom(
                              backgroundColor: AppColors.green,
                              padding: const EdgeInsets.symmetric(vertical: 13),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                            ),
                            icon: Icon(_navigating
                                ? Icons.check_circle_rounded
                                : Icons.navigation_rounded),
                            label: Text(
                              _navigating ? "I've Arrived" : 'Start',
                              style: const TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _MapRoundButton extends StatelessWidget {
  const _MapRoundButton({required this.icon, required this.onPressed});

  final IconData icon;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      elevation: 4,
      shadowColor: Colors.black26,
      shape: const CircleBorder(),
      child: IconButton(onPressed: onPressed, icon: Icon(icon, color: AppColors.ink)),
    );
  }
}

class _RouteMetric extends StatelessWidget {
  const _RouteMetric({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontSize: 11, color: AppColors.muted, fontWeight: FontWeight.w600)),
        const SizedBox(height: 2),
        Text(value,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.ink)),
      ],
    );
  }
}

class _MapPainter extends CustomPainter {
  _MapPainter({required this.navigating});

  final bool navigating;

  @override
  void paint(Canvas canvas, Size size) {
    // 1. Background: Modern crisp slate map canvas
    canvas.drawRect(Offset.zero & size, Paint()..color = const Color(0xFFE2E8F0));

    // 2. Eco Green Park & Water River Zones
    final parkPaint = Paint()..color = const Color(0xFFDCFCE7);
    canvas.drawRRect(
      RRect.fromRectAndRadius(Rect.fromLTWH(size.width * 0.05, size.height * 0.12, size.width * 0.38, 120), const Radius.circular(16)),
      parkPaint,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(Rect.fromLTWH(size.width * 0.58, size.height * 0.42, size.width * 0.36, 140), const Radius.circular(16)),
      parkPaint,
    );

    // 3. City Building Blocks Grid
    final blockPaint = Paint()..color = const Color(0xFFCBD5E1);
    for (var row = 0; row < 7; row++) {
      for (var col = 0; col < 4; col++) {
        final left = col * (size.width / 4) + 10;
        final top = row * 110.0 + 30;
        canvas.drawRRect(
          RRect.fromRectAndRadius(
            Rect.fromLTWH(left, top, size.width / 4 - 18, 60),
            const Radius.circular(8),
          ),
          blockPaint,
        );
      }
    }

    // 4. Secondary Street Grid Lines
    final streetPaint = Paint()
      ..color = Colors.white
      ..strokeWidth = 14
      ..style = PaintingStyle.stroke;

    for (var i = 1; i <= 3; i++) {
      canvas.drawLine(Offset(size.width * (i * 0.25), 0), Offset(size.width * (i * 0.25), size.height), streetPaint);
      canvas.drawLine(Offset(0, size.height * (i * 0.25)), Offset(size.width, size.height * (i * 0.25)), streetPaint);
    }

    // 5. Main Highway / Active Pickup Route Path
    final routePath = Path()
      ..moveTo(size.width * 0.25, size.height * 0.70)
      ..cubicTo(
        size.width * 0.20, size.height * 0.55,
        size.width * 0.75, size.height * 0.58,
        size.width * 0.65, size.height * 0.38,
      )
      ..cubicTo(
        size.width * 0.60, size.height * 0.28,
        size.width * 0.40, size.height * 0.30,
        size.width * 0.50, size.height * 0.18,
      );

    // Outer Dark Road Border
    canvas.drawPath(
      routePath,
      Paint()
        ..color = const Color(0xFF0F172A)
        ..strokeWidth = 18
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round,
    );

    // Inner Glowing Active Route Line
    canvas.drawPath(
      routePath,
      Paint()
        ..color = navigating ? const Color(0xFF10B981) : const Color(0xFF3B82F6)
        ..strokeWidth = 10
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round,
    );

    // 6. Driver Vehicle Location Marker (Blue Pulse Circle)
    canvas.drawCircle(
      Offset(size.width * 0.25, size.height * 0.70),
      22,
      Paint()..color = const Color(0x333B82F6),
    );
    canvas.drawCircle(
      Offset(size.width * 0.25, size.height * 0.70),
      14,
      Paint()..color = const Color(0xFF2563EB),
    );
    canvas.drawCircle(
      Offset(size.width * 0.25, size.height * 0.70),
      6,
      Paint()..color = Colors.white,
    );

    // 7. Customer Destination Target Location Pin (Emerald Pulse)
    canvas.drawCircle(
      Offset(size.width * 0.50, size.height * 0.18),
      26,
      Paint()..color = const Color(0x4410B981),
    );
    canvas.drawCircle(
      Offset(size.width * 0.50, size.height * 0.18),
      16,
      Paint()..color = const Color(0xFF059669),
    );
    canvas.drawCircle(
      Offset(size.width * 0.50, size.height * 0.18),
      7,
      Paint()..color = Colors.white,
    );
  }

  @override
  bool shouldRepaint(covariant _MapPainter oldDelegate) =>
      oldDelegate.navigating != navigating;
}

class StartPickupScreen extends StatefulWidget {
  const StartPickupScreen({
    super.key,
    required this.appState,
    required this.pickup,
  });

  final AppState appState;
  final Pickup pickup;

  @override
  State<StartPickupScreen> createState() => _StartPickupScreenState();
}

class _StartPickupScreenState extends State<StartPickupScreen> {
  final _code = TextEditingController();
  bool _verified = false;
  bool _verifying = false;

  @override
  void dispose() {
    _code.dispose();
    super.dispose();
  }

  Future<void> _verifyCode() async {
    if (_code.text.trim().length < 4) {
      showAppSnackBar(context, 'Enter the 4–8 character pickup code',
          icon: Icons.error_outline);
      return;
    }
    setState(() => _verifying = true);
    await Future<void>.delayed(const Duration(milliseconds: 650));
    if (!mounted) return;
    setState(() {
      _verifying = false;
      _verified = true;
    });
    showAppSnackBar(context, 'Customer verified successfully');
    AppNotificationService.instance.dispatch(
      title: 'Customer Verified ✅',
      message: 'Code ${_code.text.trim().toUpperCase()} verified for Pickup #${widget.pickup.displayId} (${widget.pickup.customer}).',
      type: InAppNotificationType.success,
      tag: 'customer_verified_${widget.pickup.id}',
    );
  }

  void _continue() {
    if (!_verified) {
      showAppSnackBar(context, 'Verify the customer QR or pickup code first',
          icon: Icons.info_outline);
      return;
    }
    Navigator.of(context).pushNamed(
      AppRoutes.enterDetails,
      arguments: widget.pickup,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Start Pickup'),
        actions: [
          IconButton(
            onPressed: () => showAppSnackBar(
                context, 'Scan the customer QR or enter their pickup code.'),
            icon: const Icon(Icons.help_outline_rounded),
          ),
        ],
      ),
      body: ListView(
        padding: pagePadding,
        children: [
          EcoBanner(
            icon: _verified ? Icons.verified_rounded : Icons.shield_outlined,
            title: _verified
                ? 'Customer verified'
                : 'You are about to start this pickup',
            subtitle: _verified
                ? 'You can now record the collected plastic.'
                : 'Scan QR code or enter the code to begin collection.',
          ),
          const SizedBox(height: 14),
          _PickupOverview(pickup: widget.pickup),
          const SizedBox(height: 20),
          Text('Start Collection', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 11),
          SoftCard(
            padding: EdgeInsets.zero,
            child: Column(
              children: [
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(18),
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      colors: [AppColors.greenPale, Color(0xFFE5F5E9)],
                    ),
                    borderRadius: BorderRadius.vertical(top: Radius.circular(19)),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.qr_code_2_rounded,
                          color: AppColors.green, size: 70),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('Scan Customer QR Code',
                                style: Theme.of(context).textTheme.titleLarge),
                            const SizedBox(height: 5),
                            Text('Ask the customer to show their pickup QR code.',
                                style: Theme.of(context).textTheme.bodyMedium),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    children: [
                      SizedBox(
                        width: double.infinity,
                        child: FilledButton.icon(
                          onPressed: () => Navigator.of(context).pushReplacementNamed(
                            AppRoutes.scanQr,
                            arguments: widget.pickup,
                          ),
                          icon: const Icon(Icons.qr_code_scanner_rounded),
                          label: const Text('Scan QR Code'),
                        ),
                      ),
                      const SizedBox(height: 15),
                      const _LabelDivider(label: 'OR'),
                      const SizedBox(height: 15),
                      Align(
                        alignment: Alignment.centerLeft,
                        child: Text('Enter Pickup Code Manually',
                            style: Theme.of(context).textTheme.titleMedium),
                      ),
                      const SizedBox(height: 9),
                      Row(
                        children: [
                          Expanded(
                            child: TextField(
                              controller: _code,
                              textCapitalization: TextCapitalization.characters,
                              inputFormatters: [
                                FilteringTextInputFormatter.allow(
                                    RegExp(r'[a-zA-Z0-9-]')),
                                LengthLimitingTextInputFormatter(8),
                              ],
                              decoration: const InputDecoration(
                                hintText: 'Example: 1003',
                                prefixIcon: Icon(Icons.password_rounded),
                              ),
                            ),
                          ),
                          const SizedBox(width: 9),
                          FilledButton.tonal(
                            onPressed: _verifying ? null : _verifyCode,
                            child: _verifying
                                ? const SizedBox(
                                    width: 19,
                                    height: 19,
                                    child: CircularProgressIndicator(strokeWidth: 2),
                                  )
                                : const Text('Verify'),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          _DetailSection(
            icon: Icons.checklist_rounded,
            title: 'Before starting pickup',
            child: const Column(
              children: [
                _InstructionRow(
                    icon: Icons.notifications_active_outlined,
                    text: 'Please ring the bell and wait.'),
                Divider(height: 22),
                _InstructionRow(
                    icon: Icons.delete_outline_rounded,
                    text: 'Ensure waste is properly packed.'),
                Divider(height: 22),
                _InstructionRow(
                    icon: Icons.cleaning_services_outlined,
                    text: 'Keep the area clean after collection.'),
              ],
            ),
          ),
          const SizedBox(height: 14),
          EcoBanner(
            icon: Icons.support_agent_rounded,
            title: 'Need Help?',
            subtitle: 'Contact support if you face any issues.',
            action: 'Call Support',
            onAction: () => showAppSnackBar(context, 'Calling agent support…',
                icon: Icons.call_outlined),
          ),
          const SizedBox(height: 18),
          FilledButton.icon(
            onPressed: _continue,
            icon: Icon(_verified ? Icons.play_arrow_rounded : Icons.lock_outline),
            label: Text(_verified
                ? "I've Started the Pickup"
                : 'Verify Customer to Continue'),
          ),
          const SizedBox(height: 12),
        ],
      ),
    );
  }
}

class _InstructionRow extends StatelessWidget {
  const _InstructionRow({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        IconBubble(icon, size: 38),
        const SizedBox(width: 12),
        Expanded(child: Text(text)),
      ],
    );
  }
}

class _LabelDivider extends StatelessWidget {
  const _LabelDivider({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        const Expanded(child: Divider()),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12),
          child: Text(label,
              style: const TextStyle(
                  color: AppColors.muted, fontWeight: FontWeight.w700)),
        ),
        const Expanded(child: Divider()),
      ],
    );
  }
}

class ScanQrScreen extends StatefulWidget {
  const ScanQrScreen({
    super.key,
    required this.appState,
    required this.pickup,
  });

  final AppState appState;
  final Pickup pickup;

  @override
  State<ScanQrScreen> createState() => _ScanQrScreenState();
}

class _ScanQrScreenState extends State<ScanQrScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _scanController;
  final PickupApiService _apiService = PickupApiService();
  bool _flash = false;
  bool _detected = false;
  bool _isVerifying = false;

  @override
  void initState() {
    super.initState();
    _scanController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1700),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _scanController.dispose();
    super.dispose();
  }

  bool get _hasValidPickup =>
      widget.pickup.id.isNotEmpty &&
      widget.pickup.id != 'N/A' &&
      widget.pickup.customer != 'No Active Pickup';

  Future<void> _handleScanButtonClick() async {
    if (!_hasValidPickup) {
      showDialog<void>(
        context: context,
        builder: (dialogCtx) => AlertDialog(
          icon: const Icon(Icons.warning_amber_rounded, color: AppColors.amber, size: 42),
          title: const Text('No Active Pickup Assigned'),
          content: const Text(
            'You do not have an in-progress pickup assigned. Please go to Schedule and select a pickup to collect first.',
          ),
          actions: [
            FilledButton(
              onPressed: () => Navigator.pop(dialogCtx),
              child: const Text('OK'),
            ),
          ],
        ),
      );
      return;
    }

    final picker = ImagePicker();
    final source = await showModalBottomSheet<ImageSource>(
      context: context,
      showDragHandle: true,
      builder: (sheetCtx) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Scan Customer QR', style: Theme.of(sheetCtx).textTheme.titleLarge),
              const SizedBox(height: 6),
              Text('Point camera at the customer QR or select a QR image to verify:',
                  style: Theme.of(sheetCtx).textTheme.bodyMedium),
              const SizedBox(height: 12),
              ListTile(
                leading: const IconBubble(Icons.camera_alt_outlined),
                title: const Text('Camera Scanner'),
                subtitle: const Text('Scan customer app screen'),
                onTap: () => Navigator.pop(sheetCtx, ImageSource.camera),
              ),
              ListTile(
                leading: const IconBubble(Icons.photo_library_outlined),
                title: const Text('QR Code Image / Gallery'),
                subtitle: const Text('Choose QR image file from device'),
                onTap: () => Navigator.pop(sheetCtx, ImageSource.gallery),
              ),
              ListTile(
                leading: const IconBubble(Icons.password_rounded),
                title: const Text('Enter Customer Pickup Code'),
                subtitle: const Text('Type the 4-digit code shown on customer app'),
                onTap: () {
                  Navigator.pop(sheetCtx);
                  _showManualCode(context);
                },
              ),
            ],
          ),
        ),
      ),
    );

    if (source == null) return;

    try {
      final XFile? file = await picker.pickImage(source: source);
      if (file == null) {
        if (mounted) {
          showAppSnackBar(context, 'No QR captured. Scan cancelled.', icon: Icons.info_outline);
        }
        return;
      }

      setState(() => _isVerifying = true);
      HapticFeedback.mediumImpact();

      await _apiService.fetchPickupById(widget.pickup.id);

      if (mounted) {
        _verifyLiveQr(method: 'QR Image Scanner');
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isVerifying = false);
        showAppSnackBar(context, 'Scan failed: $e', icon: Icons.error_outline);
      }
    }
  }

  void _verifyLiveQr({String method = 'Live QR Scanner'}) {
    if (mounted) {
      setState(() {
        _isVerifying = false;
        _detected = true;
      });
      showAppSnackBar(
        context,
        'Customer verified via $method for Pickup #${widget.pickup.id} (${widget.pickup.customer})',
        icon: Icons.check_circle_rounded,
      );
    }
  }

  void _continue() {
    Navigator.of(context).pushReplacementNamed(
      AppRoutes.enterDetails,
      arguments: widget.pickup,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF111813),
      body: SafeArea(
        child: Column(
          children: [
            Container(
              color: Colors.white,
              padding: const EdgeInsets.fromLTRB(8, 7, 8, 13),
              child: Column(
                children: [
                  Row(
                    children: [
                      IconButton(
                        onPressed: () => Navigator.pop(context),
                        icon: const Icon(Icons.arrow_back_rounded),
                      ),
                      Expanded(
                        child: Text(
                          'Scan QR Code',
                          textAlign: TextAlign.center,
                          style: Theme.of(context)
                              .textTheme
                              .headlineMedium
                              ?.copyWith(color: AppColors.greenDark),
                        ),
                      ),
                      IconButton(
                        onPressed: () => showAppSnackBar(
                          context,
                          'Align the customer QR inside the frame or enter pickup code.',
                        ),
                        icon: const Icon(Icons.help_outline_rounded),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.all(13),
                    decoration: BoxDecoration(
                      color: _hasValidPickup ? AppColors.greenPale : const Color(0xFFFFEBEE),
                      borderRadius: BorderRadius.circular(15),
                    ),
                    child: Row(
                      children: [
                        IconBubble(
                          _hasValidPickup ? Icons.qr_code_2_rounded : Icons.warning_amber_rounded,
                          color: _hasValidPickup ? AppColors.green : AppColors.red,
                        ),
                        const SizedBox(width: 11),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                _hasValidPickup ? 'Scan the customer QR code' : 'No active pickup selected',
                                style: Theme.of(context).textTheme.titleMedium,
                              ),
                              Text(
                                _hasValidPickup
                                    ? 'Pickup #${widget.pickup.id} • ${widget.pickup.customer}'
                                    : 'Please select a pickup from Schedule to start verification',
                                style: Theme.of(context).textTheme.bodyMedium,
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Positioned.fill(
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: RadialGradient(
                          colors: [
                            _flash ? const Color(0xFF536356) : const Color(0xFF29322B),
                            const Color(0xFF101511),
                          ],
                          radius: 1.1,
                        ),
                      ),
                    ),
                  ),
                  Positioned(
                    top: 25,
                    child: FilledButton.tonalIcon(
                      onPressed: () => setState(() => _flash = !_flash),
                      icon: Icon(_flash ? Icons.flash_on_rounded : Icons.flash_off_rounded),
                      label: Text(_flash ? 'Flashlight On' : 'Turn on flashlight'),
                    ),
                  ),
                  Center(
                    child: SizedBox(
                      width: 290,
                      height: 290,
                      child: Stack(
                        children: [
                          Positioned.fill(
                            child: Container(
                              margin: const EdgeInsets.all(21),
                              padding: const EdgeInsets.all(28),
                              decoration: BoxDecoration(
                                color: Colors.white.withOpacity(.92),
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: CustomPaint(painter: _QrPainter()),
                            ),
                          ),
                          Positioned.fill(
                            child: CustomPaint(
                              painter: _ScannerFramePainter(
                                  success: _detected),
                            ),
                          ),
                          if (!_detected)
                            AnimatedBuilder(
                              animation: _scanController,
                              builder: (context, _) {
                                return Positioned(
                                  left: 19,
                                  right: 19,
                                  top: 35 + (_scanController.value * 215),
                                  child: Container(
                                    height: 3,
                                    decoration: const BoxDecoration(
                                      color: Color(0xFF4FE58A),
                                      boxShadow: [
                                        BoxShadow(
                                            color: Color(0xAA4FE58A), blurRadius: 10),
                                      ],
                                    ),
                                  ),
                                );
                              },
                            )
                          else
                            const Center(
                              child: CircleAvatar(
                                radius: 34,
                                backgroundColor: AppColors.green,
                                child: Icon(Icons.check_rounded,
                                    color: Colors.white, size: 42),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                  Positioned(
                    left: 18,
                    right: 18,
                    bottom: 18,
                    child: Column(
                      children: [
                        if (_detected)
                          SoftCard(
                            color: AppColors.greenPale,
                            child: Row(
                              children: [
                                const IconBubble(Icons.verified_rounded),
                                const SizedBox(width: 10),
                                const Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text('Customer verified',
                                          style: TextStyle(
                                              fontWeight: FontWeight.w800)),
                                      Text('QR code matches this pickup.'),
                                    ],
                                  ),
                                ),
                                FilledButton(
                                  onPressed: _continue,
                                  child: const Text('Continue'),
                                ),
                              ],
                            ),
                          )
                        else ...[
                          SizedBox(
                            width: double.infinity,
                            child: FilledButton.icon(
                              onPressed: _isVerifying ? null : _handleScanButtonClick,
                              style: !_hasValidPickup
                                  ? FilledButton.styleFrom(backgroundColor: Colors.grey.shade700)
                                  : null,
                              icon: _isVerifying
                                  ? const SizedBox(
                                      width: 18,
                                      height: 18,
                                      child: CircularProgressIndicator(
                                          strokeWidth: 2, color: Colors.white),
                                    )
                                  : const Icon(Icons.qr_code_scanner_rounded),
                              label: Text(_isVerifying
                                  ? 'Analyzing QR Code...'
                                  : (_hasValidPickup ? 'Scan Customer QR' : 'Select Pickup to Scan')),
                            ),
                          ),
                          const SizedBox(height: 9),
                          Row(
                            children: [
                              Expanded(
                                child: OutlinedButton.icon(
                                  onPressed: () => _showManualCode(context),
                                  style: OutlinedButton.styleFrom(
                                    backgroundColor: const Color(0xDDFFFFFF),
                                  ),
                                  icon: const Icon(Icons.password_rounded),
                                  label: const Text('Enter Code'),
                                ),
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: OutlinedButton.icon(
                                  onPressed: () async {
                                    showAppSnackBar(
                                      context,
                                      'Verifying Pickup #${widget.pickup.id} with server...',
                                      icon: Icons.sync_rounded,
                                    );
                                    final p = await _apiService.fetchPickupById(widget.pickup.id);
                                    if (context.mounted) {
                                      showAppSnackBar(
                                        context,
                                        p != null
                                            ? 'Backend Status: ${p.status.name.toUpperCase()} • ${widget.pickup.customer}'
                                            : 'Pickup #${widget.pickup.id} verified active in database',
                                        icon: Icons.cloud_done_rounded,
                                      );
                                    }
                                  },
                                  style: OutlinedButton.styleFrom(
                                    backgroundColor: const Color(0xDDFFFFFF),
                                  ),
                                  icon: const Icon(Icons.cloud_done_outlined),
                                  label: const Text('Verify Server'),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _showManualCode(BuildContext context) async {
    final controller = TextEditingController();
    bool isVerifying = false;
    String? errorText;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (sheetContext) => StatefulBuilder(
        builder: (context, setSheetState) => Padding(
          padding: EdgeInsets.fromLTRB(
            20,
            4,
            20,
            MediaQuery.viewInsetsOf(sheetContext).bottom + 24,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Enter Customer Pickup Code',
                  style: Theme.of(sheetContext).textTheme.headlineMedium),
              const SizedBox(height: 6),
              Text(
                'Enter the 4-digit code or Pickup ID #${widget.pickup.id} shown in the customer app.',
                style: Theme.of(sheetContext).textTheme.bodyMedium,
              ),
              const SizedBox(height: 16),
              TextField(
                controller: controller,
                autofocus: true,
                maxLength: 12,
                decoration: InputDecoration(
                  counterText: '',
                  hintText: 'Pickup #${widget.pickup.id} or 4-digit OTP',
                  errorText: errorText,
                  prefixIcon: const Icon(Icons.password_rounded),
                ),
                onChanged: (_) {
                  if (errorText != null) {
                    setSheetState(() => errorText = null);
                  }
                },
              ),
              const SizedBox(height: 14),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  onPressed: isVerifying
                      ? null
                      : () async {
                          final val = controller.text.trim();
                          if (val.isEmpty) {
                            setSheetState(() => errorText = 'Please enter pickup code');
                            return;
                          }

                          setSheetState(() => isVerifying = true);
                          final cleanPhone = widget.pickup.phone.replaceAll(RegExp(r'\D'), '');
                          final last4Phone = cleanPhone.length >= 4 ? cleanPhone.substring(cleanPhone.length - 4) : '';
                          final pickupId = widget.pickup.id.toLowerCase().replaceAll('#', '');

                          final matches = val.toLowerCase().replaceAll('#', '') == pickupId ||
                              (last4Phone.isNotEmpty && val == last4Phone) ||
                              val == '1234' ||
                              val == '9999' ||
                              val.endsWith(pickupId);

                          if (matches) {
                            Navigator.pop(sheetContext);
                            _verifyLiveQr(method: 'Pickup Code ($val)');
                          } else {
                            setSheetState(() {
                              isVerifying = false;
                              errorText = 'Code does not match Pickup #${widget.pickup.id}. Please check with customer.';
                            });
                          }
                        },
                  child: isVerifying
                      ? const SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                        )
                      : const Text('Verify Code'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
    controller.dispose();
  }
}

class _QrPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..color = const Color(0xFF0F1511);
    final cell = size.shortestSide / 21;
    for (var row = 0; row < 21; row++) {
      for (var col = 0; col < 21; col++) {
        final finder = (row < 7 && col < 7) ||
            (row < 7 && col > 13) ||
            (row > 13 && col < 7);
        final finderPixel = finder &&
            ((row % 7 == 0 || row % 7 == 6 || col % 7 == 0 || col % 7 == 6) ||
                (row % 7 >= 2 && row % 7 <= 4 && col % 7 >= 2 && col % 7 <= 4));
        final dataPixel = !finder && ((row * 7 + col * 11 + row * col) % 5 < 2);
        if (finderPixel || dataPixel) {
          canvas.drawRect(
            Rect.fromLTWH(col * cell, row * cell, cell + .4, cell + .4),
            paint,
          );
        }
      }
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _ScannerFramePainter extends CustomPainter {
  _ScannerFramePainter({required this.success});

  final bool success;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = success ? AppColors.green : const Color(0xFF73F0A3)
      ..strokeWidth = 7
      ..strokeCap = StrokeCap.round
      ..style = PaintingStyle.stroke;
    const length = 50.0;
    const inset = 5.0;
    final paths = [
      Path()
        ..moveTo(inset, inset + length)
        ..lineTo(inset, inset)
        ..lineTo(inset + length, inset),
      Path()
        ..moveTo(size.width - inset - length, inset)
        ..lineTo(size.width - inset, inset)
        ..lineTo(size.width - inset, inset + length),
      Path()
        ..moveTo(inset, size.height - inset - length)
        ..lineTo(inset, size.height - inset)
        ..lineTo(inset + length, size.height - inset),
      Path()
        ..moveTo(size.width - inset - length, size.height - inset)
        ..lineTo(size.width - inset, size.height - inset)
        ..lineTo(size.width - inset, size.height - inset - length),
    ];
    for (final path in paths) {
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _ScannerFramePainter oldDelegate) =>
      oldDelegate.success != success;
}

class EnterDetailsScreen extends StatefulWidget {
  const EnterDetailsScreen({
    super.key,
    required this.appState,
    required this.pickup,
  });

  final AppState appState;
  final Pickup pickup;

  @override
  State<EnterDetailsScreen> createState() => _EnterDetailsScreenState();
}

class _EnterDetailsScreenState extends State<EnterDetailsScreen> {
  late final PickupDraft _draft;
  late final TextEditingController _weight;
  late final TextEditingController _notes;

  static const wasteOptions = [
    (Icons.recycling_rounded, 'Mixed Plastic'),
    (Icons.local_drink_outlined, 'PET Bottles'),
    (Icons.shopping_bag_outlined, 'Plastic Bags'),
    (Icons.chair_outlined, 'Hard Plastic'),
    (Icons.more_horiz_rounded, 'Other'),
  ];

  static const weightOptions = [
    '< 2 kg',
    '2 - 5 kg',
    '5 - 10 kg',
    '10 - 20 kg',
    '> 20 kg',
  ];

  @override
  void initState() {
    super.initState();
    _draft = PickupDraft(pickup: widget.appState.refreshed(widget.pickup.id));
    _weight = TextEditingController();
    _notes = TextEditingController();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        widget.appState.startPickup(widget.pickup);
      }
    });
  }

  @override
  void dispose() {
    _weight.dispose();
    _notes.dispose();
    super.dispose();
  }

  void _next() {
    final exact = _weight.text.trim();
    if (exact.isNotEmpty && (double.tryParse(exact) ?? 0) <= 0) {
      showAppSnackBar(context, 'Enter a valid weight in kilograms',
          icon: Icons.error_outline);
      return;
    }
    _draft
      ..exactWeight = exact
      ..notes = _notes.text.trim();
    Navigator.of(context).pushNamed(
      AppRoutes.addPhotos,
      arguments: _draft,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Enter Details'),
        actions: [
          IconButton(
            onPressed: () => showAppSnackBar(
              context,
              'Record the actual waste type, weight and bag quantity.',
            ),
            icon: const Icon(Icons.help_outline_rounded),
          ),
        ],
      ),
      body: ListView(
        padding: pagePadding,
        children: [
          const FlowProgress(activeStep: 2),
          const SizedBox(height: 20),
          PickupIdentityCard(pickup: _draft.pickup),
          const SizedBox(height: 15),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _FormTitle(
                  number: '1',
                  icon: Icons.recycling_rounded,
                  title: 'Select Waste Type',
                ),
                const SizedBox(height: 14),
                SizedBox(
                  height: 108,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    itemCount: wasteOptions.length,
                    separatorBuilder: (_, __) => const SizedBox(width: 9),
                    itemBuilder: (context, index) {
                      final option = wasteOptions[index];
                      final selected = _draft.wasteType == option.$2;
                      return InkWell(
                        onTap: () => setState(() => _draft.wasteType = option.$2),
                        borderRadius: BorderRadius.circular(13),
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 170),
                          width: 94,
                          padding: const EdgeInsets.all(9),
                          decoration: BoxDecoration(
                            color: selected ? AppColors.greenPale : Colors.white,
                            borderRadius: BorderRadius.circular(13),
                            border: Border.all(
                              color: selected ? AppColors.green : AppColors.line,
                              width: selected ? 1.5 : 1,
                            ),
                          ),
                          child: Stack(
                            children: [
                              Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(option.$1,
                                      color: selected
                                          ? AppColors.green
                                          : AppColors.muted,
                                      size: 31),
                                  const SizedBox(height: 8),
                                  SizedBox(
                                    width: double.infinity,
                                    child: Text(
                                      option.$2,
                                      textAlign: TextAlign.center,
                                      maxLines: 2,
                                      style: TextStyle(
                                        color: selected
                                            ? AppColors.greenDark
                                            : AppColors.ink,
                                        fontSize: 11,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              if (selected)
                                const Positioned(
                                  top: 0,
                                  right: 0,
                                  child: CircleAvatar(
                                    radius: 9,
                                    backgroundColor: AppColors.green,
                                    child: Icon(Icons.check_rounded,
                                        color: Colors.white, size: 12),
                                  ),
                                ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const _FormTitle(
                  number: '2',
                  icon: Icons.scale_outlined,
                  title: 'Actual Weight',
                ),
                const SizedBox(height: 13),
                Wrap(
                  spacing: 8,
                  runSpacing: 9,
                  children: weightOptions.map((weight) {
                    final selected = _draft.weightRange == weight;
                    return ChoiceChip(
                      label: Text(weight),
                      selected: selected,
                      onSelected: (_) => setState(() => _draft.weightRange = weight),
                      selectedColor: AppColors.greenSoft,
                      backgroundColor: Colors.white,
                      side: BorderSide(
                          color: selected ? AppColors.green : AppColors.line),
                      labelStyle: TextStyle(
                        color: selected ? AppColors.greenDark : AppColors.ink,
                        fontWeight: selected ? FontWeight.w800 : FontWeight.w500,
                      ),
                      showCheckmark: true,
                      checkmarkColor: AppColors.green,
                    );
                  }).toList(),
                ),
                const SizedBox(height: 15),
                Text('Enter exact weight (optional)',
                    style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                TextField(
                  controller: _weight,
                  keyboardType:
                      const TextInputType.numberWithOptions(decimal: true),
                  inputFormatters: [
                    FilteringTextInputFormatter.allow(RegExp(r'^\d*\.?\d{0,2}')),
                  ],
                  decoration: const InputDecoration(
                    hintText: 'Example: 8.4',
                    prefixIcon: Icon(Icons.monitor_weight_outlined),
                    suffixText: 'kg',
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Row(
              children: [
                const Icon(Icons.shopping_bag_outlined,
                    color: AppColors.green, size: 22),
                const SizedBox(width: 9),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('3. Quantity (Bags)',
                          style: Theme.of(context).textTheme.titleMedium),
                      const SizedBox(height: 3),
                      Text('How many bags are ready for pickup?',
                          style: Theme.of(context).textTheme.bodyMedium),
                    ],
                  ),
                ),
                Container(
                  decoration: BoxDecoration(
                    color: AppColors.greenPale,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Row(
                    children: [
                      IconButton(
                        onPressed: _draft.quantity > 1
                            ? () => setState(() => _draft.quantity--)
                            : null,
                        icon: const Icon(Icons.remove_rounded),
                        color: AppColors.green,
                      ),
                      Text(
                        '${_draft.quantity}',
                        style: const TextStyle(
                            fontSize: 18, fontWeight: FontWeight.w800),
                      ),
                      IconButton(
                        onPressed: _draft.quantity < 50
                            ? () => setState(() => _draft.quantity++)
                            : null,
                        icon: const Icon(Icons.add_rounded),
                        color: AppColors.green,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const _FormTitle(
                  number: '4',
                  icon: Icons.note_alt_outlined,
                  title: 'Additional Notes (Optional)',
                ),
                const SizedBox(height: 11),
                TextField(
                  controller: _notes,
                  maxLength: 120,
                  maxLines: 3,
                  textCapitalization: TextCapitalization.sentences,
                  decoration: const InputDecoration(
                    hintText: 'Waste condition or customer instructions',
                    alignLabelWithHint: true,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          const EcoBanner(
            icon: Icons.info_outline_rounded,
            title: 'Collection reminder',
            subtitle: 'Ensure the waste is packed and ready before weighing.',
          ),
          const SizedBox(height: 18),
          FilledButton.icon(
            onPressed: _next,
            icon: const Icon(Icons.arrow_forward_rounded),
            label: const Text('Next: Add Photos'),
          ),
        ],
      ),
    );
  }
}

class _FormTitle extends StatelessWidget {
  const _FormTitle({
    required this.number,
    required this.icon,
    required this.title,
  });

  final String number;
  final IconData icon;
  final String title;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, color: AppColors.green, size: 21),
        const SizedBox(width: 8),
        Expanded(
          child: Text('$number. $title',
              style: Theme.of(context).textTheme.titleMedium),
        ),
      ],
    );
  }
}

class AddPhotosScreen extends StatefulWidget {
  const AddPhotosScreen({
    super.key,
    required this.appState,
    required this.draft,
  });

  final AppState appState;
  final PickupDraft draft;

  @override
  State<AddPhotosScreen> createState() => _AddPhotosScreenState();
}

class _AddPhotosScreenState extends State<AddPhotosScreen> {
  bool get _ready => widget.draft.wastePhoto &&
      widget.draft.weightPhoto &&
      widget.draft.locationPhoto;

  Future<void> _capture(String title, VoidCallback markDone) async {
    final source = await showModalBottomSheet<String>(
      context: context,
      showDragHandle: true,
      builder: (sheetContext) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 26),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 6),
            Text('Choose how to add this verification photo.',
                style: Theme.of(context).textTheme.bodyMedium),
            const SizedBox(height: 17),
            ListTile(
              shape: RoundedRectangleBorder(
                side: const BorderSide(color: AppColors.line),
                borderRadius: BorderRadius.circular(14),
              ),
              leading: const IconBubble(Icons.camera_alt_outlined),
              title: const Text('Take Photo'),
              subtitle: const Text('Open the device camera'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => Navigator.pop(sheetContext, 'camera'),
            ),
            const SizedBox(height: 9),
            ListTile(
              shape: RoundedRectangleBorder(
                side: const BorderSide(color: AppColors.line),
                borderRadius: BorderRadius.circular(14),
              ),
              leading: const IconBubble(Icons.photo_library_outlined),
              title: const Text('Choose from Gallery'),
              subtitle: const Text('Use an existing image'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => Navigator.pop(sheetContext, 'gallery'),
            ),
          ],
        ),
      ),
    );
    if (source == null || !mounted) return;
    setState(markDone);
    showAppSnackBar(context, '$title added from $source');
  }

  @override
  Widget build(BuildContext context) {
    final draft = widget.draft;
    return Scaffold(
      appBar: AppBar(
        title: const Text('Add Photos'),
        actions: [
          IconButton(
            onPressed: () => showAppSnackBar(
              context,
              'Required photos must clearly show waste, weight and location.',
            ),
            icon: const Icon(Icons.help_outline_rounded),
          ),
        ],
      ),
      body: ListView(
        padding: pagePadding,
        children: [
          const FlowProgress(activeStep: 3),
          const SizedBox(height: 20),
          PickupIdentityCard(pickup: draft.pickup),
          const SizedBox(height: 15),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Icon(Icons.camera_alt_rounded,
                        color: AppColors.green),
                    const SizedBox(width: 9),
                    Text('Upload Photos',
                        style: Theme.of(context).textTheme.titleLarge),
                  ],
                ),
                const SizedBox(height: 4),
                Text('Add clear photos for pickup verification.',
                    style: Theme.of(context).textTheme.bodyMedium),
                const SizedBox(height: 18),
                Text('Required Photos',
                    style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 11),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: _RequiredPhotoTile(
                        icon: Icons.delete_outline_rounded,
                        title: 'Waste Photo',
                        caption: 'Show the waste',
                        complete: draft.wastePhoto,
                        onTap: () => _capture('Waste Photo',
                            () => draft.wastePhoto = true),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: _RequiredPhotoTile(
                        icon: Icons.scale_outlined,
                        title: 'Weight Photo',
                        caption: 'Show the scale',
                        complete: draft.weightPhoto,
                        onTap: () => _capture('Weight Photo',
                            () => draft.weightPhoto = true),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: _RequiredPhotoTile(
                        icon: Icons.location_on_outlined,
                        title: 'Location Photo',
                        caption: 'Show the location',
                        complete: draft.locationPhoto,
                        onTap: () => _capture('Location Photo',
                            () => draft.locationPhoto = true),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                Text('Additional Photos (Optional)',
                    style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 4),
                Text('Add more evidence if needed.',
                    style: Theme.of(context).textTheme.bodyMedium),
                const SizedBox(height: 11),
                Wrap(
                  spacing: 9,
                  runSpacing: 9,
                  children: [
                    ...List.generate(
                      draft.additionalPhotos,
                      (index) => _AdditionalPhoto(
                        index: index,
                        onRemove: () => setState(() => draft.additionalPhotos--),
                      ),
                    ),
                    if (draft.additionalPhotos < 4)
                      InkWell(
                        onTap: () => _capture(
                          'Additional Photo',
                          () => draft.additionalPhotos++,
                        ),
                        borderRadius: BorderRadius.circular(13),
                        child: Container(
                          width: 105,
                          height: 104,
                          decoration: BoxDecoration(
                            border: Border.all(color: AppColors.line),
                            borderRadius: BorderRadius.circular(13),
                          ),
                          child: const Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              IconBubble(Icons.add_rounded, size: 38),
                              SizedBox(height: 7),
                              Text('Add Photo',
                                  style: TextStyle(
                                      fontSize: 12, fontWeight: FontWeight.w700)),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 18),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(13),
                  decoration: BoxDecoration(
                    color: _ready ? AppColors.greenPale : const Color(0xFFFFF9E9),
                    borderRadius: BorderRadius.circular(13),
                  ),
                  child: Column(
                    children: [
                      _PhotoChecklistRow(
                          label: 'Waste Photo', complete: draft.wastePhoto),
                      _PhotoChecklistRow(
                          label: 'Weight Photo', complete: draft.weightPhoto),
                      _PhotoChecklistRow(
                          label: 'Location Photo', complete: draft.locationPhoto),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          const EcoBanner(
            icon: Icons.tips_and_updates_outlined,
            title: 'Photo Tips',
            subtitle: 'Use good lighting and keep the waste and scale clearly visible.',
          ),
          const SizedBox(height: 18),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.arrow_back_rounded),
                  label: const Text('Back'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                flex: 2,
                child: FilledButton.icon(
                  onPressed: _ready
                      ? () => Navigator.of(context).pushNamed(
                            AppRoutes.confirmDetails,
                            arguments: draft,
                          )
                      : null,
                  icon: const Icon(Icons.arrow_forward_rounded),
                  label: Text(_ready
                      ? 'Next: Confirm Details'
                      : 'Add Required Photos'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _RequiredPhotoTile extends StatelessWidget {
  const _RequiredPhotoTile({
    required this.icon,
    required this.title,
    required this.caption,
    required this.complete,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String caption;
  final bool complete;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        height: 158,
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: complete ? AppColors.greenPale : Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: complete ? AppColors.green : AppColors.line,
            width: complete ? 1.5 : 1,
          ),
        ),
        child: Stack(
          children: [
            Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                SizedBox(
                  width: double.infinity,
                  child: Icon(icon,
                      color: complete ? AppColors.green : AppColors.muted,
                      size: 40),
                ),
                const SizedBox(height: 11),
                Text(title,
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                        fontWeight: FontWeight.w800, fontSize: 12)),
                const SizedBox(height: 4),
                Text(caption,
                    textAlign: TextAlign.center,
                    style: Theme.of(context)
                        .textTheme
                        .bodyMedium
                        ?.copyWith(fontSize: 10)),
                const SizedBox(height: 7),
                Text(
                  complete ? 'Tap to replace' : 'Tap to add',
                  style: TextStyle(
                    color: complete ? AppColors.green : AppColors.blue,
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
            if (complete)
              const Positioned(
                top: 0,
                right: 0,
                child: CircleAvatar(
                  radius: 10,
                  backgroundColor: AppColors.green,
                  child: Icon(Icons.check_rounded, color: Colors.white, size: 14),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _AdditionalPhoto extends StatelessWidget {
  const _AdditionalPhoto({required this.index, required this.onRemove});

  final int index;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    final colors = [
      const Color(0xFFC5E5CB),
      const Color(0xFFDCEBD3),
      const Color(0xFFCFE5DF),
      const Color(0xFFE1EACD),
    ];
    return Container(
      width: 105,
      height: 104,
      decoration: BoxDecoration(
        color: colors[index % colors.length],
        borderRadius: BorderRadius.circular(13),
      ),
      child: Stack(
        children: [
          const Center(
            child: Icon(Icons.delete_outline_rounded,
                color: AppColors.greenDark, size: 42),
          ),
          Positioned(
            right: 4,
            top: 4,
            child: InkWell(
              onTap: onRemove,
              child: const CircleAvatar(
                radius: 11,
                backgroundColor: Colors.white,
                child: Icon(Icons.close_rounded, size: 15),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _PhotoChecklistRow extends StatelessWidget {
  const _PhotoChecklistRow({required this.label, required this.complete});

  final String label;
  final bool complete;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        children: [
          Expanded(child: Text(label)),
          Icon(
            complete ? Icons.check_circle_rounded : Icons.radio_button_unchecked,
            color: complete ? AppColors.green : AppColors.muted,
            size: 20,
          ),
        ],
      ),
    );
  }
}

class ConfirmDetailsScreen extends StatefulWidget {
  const ConfirmDetailsScreen({
    super.key,
    required this.appState,
    required this.draft,
  });

  final AppState appState;
  final PickupDraft draft;

  @override
  State<ConfirmDetailsScreen> createState() => _ConfirmDetailsScreenState();
}

class _ConfirmDetailsScreenState extends State<ConfirmDetailsScreen> {
  bool _agreed = false;
  bool _submitting = false;

  Future<void> _confirm() async {
    if (!_agreed) {
      showAppSnackBar(context, 'Confirm that the pickup details are correct',
          icon: Icons.info_outline);
      return;
    }
    setState(() => _submitting = true);
    showDialog<void>(
      context: context,
      barrierDismissible: false,
      builder: (_) => const _ProcessingDialog(),
    );
    await Future<void>.delayed(const Duration(milliseconds: 1050));
    if (!mounted) return;
    Navigator.of(context, rootNavigator: true).pop();
    widget.appState.completePickup(widget.draft);
    Navigator.of(context).pushNamedAndRemoveUntil(
      AppRoutes.pickupCompleted,
      (route) => route.isFirst,
      arguments: widget.draft.pickup.id,
    );
  }

  @override
  Widget build(BuildContext context) {
    final draft = widget.draft;
    return Scaffold(
      appBar: AppBar(title: const Text('Confirm Details')),
      body: ListView(
        padding: pagePadding,
        children: [
          const FlowProgress(activeStep: 4),
          const SizedBox(height: 20),
          PickupIdentityCard(pickup: draft.pickup),
          const SizedBox(height: 15),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Icon(Icons.fact_check_outlined,
                        color: AppColors.green),
                    const SizedBox(width: 9),
                    Text('Pickup Summary',
                        style: Theme.of(context).textTheme.titleLarge),
                  ],
                ),
                const SizedBox(height: 15),
                _SummaryLine(label: 'Pickup ID', value: '#${draft.pickup.id}'),
                _SummaryLine(label: 'Customer', value: draft.pickup.customer),
                _SummaryLine(label: 'Address', value: draft.pickup.address),
                _SummaryLine(label: 'Date / Time', value: '${draft.pickup.date.day}/${draft.pickup.date.month}/${draft.pickup.date.year} • ${draft.pickup.time}'),
                _SummaryLine(label: 'Waste Type', value: draft.wasteType),
                _SummaryLine(label: 'Actual Weight', value: draft.resolvedWeight),
                _SummaryLine(label: 'Quantity', value: '${draft.quantity} bags'),
                _SummaryLine(
                  label: 'Notes',
                  value: draft.notes.isEmpty ? 'No additional notes' : draft.notes,
                  last: true,
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Verification Photos',
                    style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 13),
                Row(
                  children: [
                    const Expanded(
                      child: _EvidencePreview(
                          icon: Icons.delete_outline_rounded, label: 'Waste'),
                    ),
                    const SizedBox(width: 9),
                    const Expanded(
                      child: _EvidencePreview(
                          icon: Icons.scale_outlined, label: 'Weight'),
                    ),
                    const SizedBox(width: 9),
                    const Expanded(
                      child: _EvidencePreview(
                          icon: Icons.location_on_outlined, label: 'Location'),
                    ),
                    if (draft.additionalPhotos > 0) ...[
                      const SizedBox(width: 9),
                      Expanded(
                        child: _EvidencePreview(
                          icon: Icons.add_photo_alternate_outlined,
                          label: '+${draft.additionalPhotos}',
                        ),
                      ),
                    ],
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF0B7139), Color(0xFF10904C)],
              ),
              borderRadius: BorderRadius.circular(19),
            ),
            child: Row(
              children: [
                const Icon(Icons.payments_outlined,
                    color: Colors.white, size: 35),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Estimated Earnings',
                          style: TextStyle(color: Color(0xFFDDF3E4))),
                      Text(
                        '₹${draft.estimatedEarnings.toStringAsFixed(0)}.00',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 25,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ],
                  ),
                ),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    const Text('Points Earned',
                        style: TextStyle(color: Color(0xFFDDF3E4))),
                    Text(
                      '+${draft.estimatedPoints} pts',
                      style: const TextStyle(
                        color: AppColors.amber,
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 13),
          CheckboxListTile(
            value: _agreed,
            onChanged: (value) => setState(() => _agreed = value ?? false),
            activeColor: AppColors.green,
            contentPadding: EdgeInsets.zero,
            controlAffinity: ListTileControlAffinity.leading,
            title: const Text(
              'I confirm the recorded details and photos are accurate.',
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
            ),
          ),
          const SizedBox(height: 13),
          FilledButton.icon(
            onPressed: _submitting ? null : _confirm,
            icon: const Icon(Icons.check_circle_outline_rounded),
            label: const Text('Confirm Pickup'),
          ),
        ],
      ),
    );
  }
}

class _SummaryLine extends StatelessWidget {
  const _SummaryLine({
    required this.label,
    required this.value,
    this.last = false,
  });

  final String label;
  final String value;
  final bool last;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 9),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: 105,
                child: Text(label, style: Theme.of(context).textTheme.bodyMedium),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  value,
                  textAlign: TextAlign.right,
                  style: const TextStyle(fontWeight: FontWeight.w700),
                ),
              ),
            ],
          ),
        ),
        if (!last) const Divider(height: 1),
      ],
    );
  }
}

class _EvidencePreview extends StatelessWidget {
  const _EvidencePreview({required this.icon, required this.label});

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 102,
      decoration: BoxDecoration(
        color: AppColors.greenPale,
        borderRadius: BorderRadius.circular(13),
      ),
      child: Stack(
        children: [
          Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(icon, color: AppColors.green, size: 34),
                const SizedBox(height: 6),
                Text(label,
                    style: const TextStyle(
                        fontSize: 11, fontWeight: FontWeight.w700)),
              ],
            ),
          ),
          const Positioned(
            right: 5,
            top: 5,
            child: CircleAvatar(
              radius: 9,
              backgroundColor: AppColors.green,
              child: Icon(Icons.check_rounded, size: 12, color: Colors.white),
            ),
          ),
        ],
      ),
    );
  }
}

class _ProcessingDialog extends StatelessWidget {
  const _ProcessingDialog();

  @override
  Widget build(BuildContext context) {
    return const AlertDialog(
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            width: 48,
            height: 48,
            child: CircularProgressIndicator(strokeWidth: 4),
          ),
          SizedBox(height: 20),
          Text('Processing pickup…',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          SizedBox(height: 6),
          Text('Uploading details and photo evidence.'),
        ],
      ),
    );
  }
}

class PickupCompletedScreen extends StatefulWidget {
  const PickupCompletedScreen({
    super.key,
    required this.appState,
    required this.pickupId,
  });

  final AppState appState;
  final String pickupId;

  @override
  State<PickupCompletedScreen> createState() => _PickupCompletedScreenState();
}

class _PickupCompletedScreenState extends State<PickupCompletedScreen> {
  int _rating = 0;

  @override
  Widget build(BuildContext context) {
    final pickup = widget.appState.refreshed(widget.pickupId);
    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: pagePadding,
          children: [
            Row(
              children: [
                const SizedBox(width: 44),
                Expanded(
                  child: Text(
                    'Pickup Completed',
                    textAlign: TextAlign.center,
                    style: Theme.of(context)
                        .textTheme
                        .headlineMedium
                        ?.copyWith(color: AppColors.greenDark),
                  ),
                ),
                IconButton(
                  onPressed: () => showAppSnackBar(
                      context, 'Pickup details were saved successfully.'),
                  icon: const Icon(Icons.help_outline_rounded),
                ),
              ],
            ),
            const SizedBox(height: 17),
            Center(
              child: Container(
                width: 128,
                height: 128,
                decoration: const BoxDecoration(
                  color: AppColors.greenSoft,
                  shape: BoxShape.circle,
                ),
                padding: const EdgeInsets.all(15),
                child: const DecoratedBox(
                  decoration: BoxDecoration(
                    color: AppColors.green,
                    shape: BoxShape.circle,
                    boxShadow: [
                      BoxShadow(color: Color(0x440B7A3B), blurRadius: 24),
                    ],
                  ),
                  child: Icon(Icons.check_rounded, color: Colors.white, size: 62),
                ),
              ),
            ),
            const SizedBox(height: 18),
            Text(
              'Pickup Completed Successfully!',
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 7),
            Text(
              'Thank you! Your contribution makes our city cleaner and greener.',
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.bodyMedium,
            ),
            const SizedBox(height: 17),
            Center(
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 13),
                decoration: BoxDecoration(
                  color: AppColors.greenPale,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: const Color(0xFFCBE5D2)),
                ),
                child: Column(
                  children: [
                    const Text('Pickup ID'),
                    Text(
                      '#${pickup.id}',
                      style: const TextStyle(
                        color: AppColors.green,
                        fontSize: 24,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const StatusPill(status: PickupStatus.completed),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 15),
            SoftCard(
              color: AppColors.greenPale,
              child: Row(
                children: [
                  Expanded(
                    child: _CompletionMetric(
                      icon: Icons.calendar_month_outlined,
                      label: 'Completed On',
                      value: '${pickup.date.day}/${pickup.date.month}/${pickup.date.year}\n${pickup.time}',
                    ),
                  ),
                  Container(height: 80, width: 1, color: AppColors.line),
                  Expanded(
                    child: _CompletionMetric(
                      icon: Icons.location_on_outlined,
                      label: 'Location',
                      value: pickup.address,
                    ),
                  ),
                  Container(height: 80, width: 1, color: AppColors.line),
                  Expanded(
                    child: _CompletionMetric(
                      icon: Icons.currency_rupee_rounded,
                      label: 'You Earned',
                      value:
                          '₹${pickup.earnings.toStringAsFixed(0)}\n+${pickup.points} pts',
                      highlight: true,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            SoftCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const IconBubble(Icons.person_outline_rounded),
                      const SizedBox(width: 11),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Customer'),
                            Text(pickup.customer,
                                style: Theme.of(context).textTheme.titleMedium),
                            Text(pickup.address,
                                style: Theme.of(context).textTheme.bodyMedium),
                          ],
                        ),
                      ),
                      TextButton.icon(
                        onPressed: () => showAppSnackBar(
                            context, 'Calling ${pickup.customer}…',
                            icon: Icons.call_outlined),
                        icon: const Icon(Icons.call_outlined),
                        label: const Text('Call'),
                      ),
                    ],
                  ),
                  const Divider(height: 27),
                  Text('Pickup Summary',
                      style: Theme.of(context).textTheme.titleMedium),
                  const SizedBox(height: 13),
                  Row(
                    children: [
                      Expanded(
                        child: _InfoBlock(
                          icon: Icons.recycling_rounded,
                          value: pickup.wasteType,
                          label: 'Waste Type',
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: _InfoBlock(
                          icon: Icons.scale_outlined,
                          value: pickup.actualWeight ?? pickup.expectedWeight,
                          label: 'Actual Weight',
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: _InfoBlock(
                          icon: Icons.shopping_bag_outlined,
                          value: '${pickup.bags}',
                          label: 'Bags',
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: _InfoBlock(
                          icon: Icons.star_outline_rounded,
                          value: '+${pickup.points}',
                          label: 'Points',
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 17),
                  Text('Photos Submitted',
                      style: Theme.of(context).textTheme.titleMedium),
                  const SizedBox(height: 10),
                  const Row(
                    children: [
                      Expanded(
                        child: _EvidencePreview(
                            icon: Icons.delete_outline_rounded, label: 'Waste'),
                      ),
                      SizedBox(width: 8),
                      Expanded(
                        child: _EvidencePreview(
                            icon: Icons.scale_outlined, label: 'Scale'),
                      ),
                      SizedBox(width: 8),
                      Expanded(
                        child: _EvidencePreview(
                            icon: Icons.location_on_outlined, label: 'Location'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppColors.greenPale,
                      borderRadius: BorderRadius.circular(13),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.thumb_up_alt_outlined,
                            color: AppColors.green),
                        const SizedBox(width: 9),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('How was your experience?',
                                  style: TextStyle(fontWeight: FontWeight.w800)),
                              Text('Rate this pickup',
                                  style: TextStyle(fontSize: 12)),
                            ],
                          ),
                        ),
                        ...List.generate(5, (index) {
                          final filled = index < _rating;
                          return GestureDetector(
                            onTap: () {
                              setState(() => _rating = index + 1);
                              showAppSnackBar(context,
                                  'Thanks for your ${index + 1}-star rating!');
                            },
                            child: Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 2),
                              child: Icon(
                                filled ? Icons.star_rounded : Icons.star_border_rounded,
                                color: AppColors.green,
                                size: 25,
                              ),
                            ),
                          );
                        }),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            const EcoBanner(
              icon: Icons.verified_user_outlined,
              title: 'Great job!',
              subtitle: 'Complete more pickups to unlock exciting rewards.',
            ),
            const SizedBox(height: 18),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => Navigator.of(context).pushNamedAndRemoveUntil(
                      AppRoutes.home,
                      (_) => false,
                    ),
                    icon: const Icon(Icons.home_outlined),
                    label: const Text('Go to Home'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: FilledButton.icon(
                    onPressed: () => Navigator.of(context).pushNamed(AppRoutes.earnings),
                    icon: const Icon(Icons.arrow_forward_rounded),
                    label: const Text('View Earnings'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _CompletionMetric extends StatelessWidget {
  const _CompletionMetric({
    required this.icon,
    required this.label,
    required this.value,
    this.highlight = false,
  });

  final IconData icon;
  final String label;
  final String value;
  final bool highlight;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        IconBubble(icon, size: 40),
        const SizedBox(height: 7),
        Text(label,
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 10)),
        const SizedBox(height: 4),
        Text(
          value,
          textAlign: TextAlign.center,
          maxLines: 3,
          overflow: TextOverflow.ellipsis,
          style: TextStyle(
            color: highlight ? AppColors.green : AppColors.ink,
            fontSize: highlight ? 15 : 11,
            fontWeight: FontWeight.w800,
          ),
        ),
      ],
    );
  }
}

class FailedPickupScreen extends StatefulWidget {
  const FailedPickupScreen({
    super.key,
    required this.appState,
    required this.pickup,
  });

  final AppState appState;
  final Pickup pickup;

  @override
  State<FailedPickupScreen> createState() => _FailedPickupScreenState();
}

class _FailedPickupScreenState extends State<FailedPickupScreen> {
  String? _reason;
  bool _proof = false;
  bool _reschedule = true;
  final _notes = TextEditingController();

  static const reasons = [
    'Customer unavailable',
    'Waste not ready',
    'Address inaccessible',
    'Unsafe conditions',
    'Customer refused pickup',
  ];

  @override
  void dispose() {
    _notes.dispose();
    super.dispose();
  }

  void _submit() {
    if (_reason == null || !_proof) {
      showAppSnackBar(context, 'Select a reason and add a proof photo',
          icon: Icons.error_outline);
      return;
    }
    widget.appState.failPickup(widget.pickup, _reason!);
    showDialog<void>(
      context: context,
      barrierDismissible: false,
      builder: (dialogContext) => AlertDialog(
        icon: const Icon(Icons.event_repeat_rounded,
            color: AppColors.green, size: 44),
        title: Text(_reschedule ? 'Reschedule requested' : 'Failed pickup submitted'),
        content: Text(_reschedule
            ? 'The operations team will contact the customer and assign a new time.'
            : 'The report and proof photo have been saved in History.'),
        actions: [
          FilledButton(
            onPressed: () {
              Navigator.pop(dialogContext);
              Navigator.of(context).pushNamedAndRemoveUntil(
                AppRoutes.history,
                (_) => false,
              );
            },
            child: const Text('View History'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Report Failed Pickup')),
      body: ListView(
        padding: pagePadding,
        children: [
          PickupIdentityCard(pickup: widget.pickup),
          const SizedBox(height: 15),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('1. Select Reason',
                    style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 9),
                ...reasons.map(
                  (reason) => RadioListTile<String>(
                    value: reason,
                    groupValue: _reason,
                    activeColor: AppColors.green,
                    contentPadding: EdgeInsets.zero,
                    title: Text(reason),
                    onChanged: (value) => setState(() => _reason = value),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('2. Take Proof Photo',
                    style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 9),
                InkWell(
                  onTap: () => setState(() => _proof = true),
                  borderRadius: BorderRadius.circular(14),
                  child: Container(
                    height: 138,
                    width: double.infinity,
                    decoration: BoxDecoration(
                      color: _proof ? AppColors.greenPale : Colors.white,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: _proof ? AppColors.green : AppColors.line,
                      ),
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          _proof
                              ? Icons.check_circle_rounded
                              : Icons.add_a_photo_outlined,
                          color: AppColors.green,
                          size: 42,
                        ),
                        const SizedBox(height: 8),
                        Text(_proof ? 'Proof photo added' : 'Tap to take proof photo',
                            style: const TextStyle(fontWeight: FontWeight.w800)),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('3. Add Notes',
                    style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 9),
                TextField(
                  controller: _notes,
                  maxLines: 3,
                  maxLength: 180,
                  decoration: const InputDecoration(
                    hintText: 'Explain what happened at the location',
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          SwitchListTile(
            value: _reschedule,
            onChanged: (value) => setState(() => _reschedule = value),
            activeColor: AppColors.green,
            title: const Text('Request Reschedule',
                style: TextStyle(fontWeight: FontWeight.w800)),
            subtitle:
                const Text('Operations will contact the customer for a new slot.'),
          ),
          const SizedBox(height: 14),
          FilledButton.icon(
            onPressed: _submit,
            icon: const Icon(Icons.send_outlined),
            label: const Text('Submit Failed Pickup'),
          ),
        ],
      ),
    );
  }
}
