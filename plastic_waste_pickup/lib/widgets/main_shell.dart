import 'package:flutter/material.dart';

import '../core/app_routes.dart';
import '../core/app_state.dart';
import '../core/app_theme.dart';
import '../models/pickup.dart';
import '../screens/history_screen.dart';
import '../screens/home_schedule_screens.dart';
import '../screens/profile_screens.dart';
import 'common.dart';

class MainShell extends StatefulWidget {
  const MainShell({
    super.key,
    required this.appState,
    this.initialIndex = 0,
  });

  final AppState appState;
  final int initialIndex;

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  late int _index;

  @override
  void initState() {
    super.initState();
    _index = widget.initialIndex.clamp(0, 4).toInt();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      extendBody: true,
      body: AnimatedBuilder(
        animation: widget.appState,
        builder: (context, _) => IndexedStack(
          index: _index,
          children: [
            HomeScreen(
              appState: widget.appState,
              onOpenSchedule: () => setState(() => _index = 1),
            ),
            ScheduleScreen(appState: widget.appState),
            const SizedBox.shrink(),
            HistoryScreen(appState: widget.appState),
            ProfileScreen(appState: widget.appState),
          ],
        ),
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerDocked,
      floatingActionButton: Semantics(
        button: true,
        label: 'Scan pickup',
        child: Container(
          width: 72,
          height: 72,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            border: Border.all(color: Colors.white, width: 5),
            boxShadow: const [
              BoxShadow(
                color: Color(0x330B7A3B),
                blurRadius: 18,
                offset: Offset(0, 7),
              ),
            ],
          ),
          child: FloatingActionButton(
            heroTag: 'main_scan_button',
            elevation: 0,
            backgroundColor: AppColors.green,
            onPressed: () {
              if (widget.appState.hasActivePickup) {
                Navigator.of(context).pushNamed(
                  AppRoutes.scanQr,
                  arguments: widget.appState.activePickup,
                );
                return;
              }

              final upcoming = widget.appState.pickups
                  .where((p) => p.status == PickupStatus.upcoming || p.status == PickupStatus.inProgress)
                  .toList();

              if (upcoming.isEmpty) {
                showAppSnackBar(
                  context,
                  'No active pickups scheduled. Please accept a pickup from Schedule before scanning.',
                  icon: Icons.info_outline,
                );
                return;
              }

              showModalBottomSheet<void>(
                context: context,
                showDragHandle: true,
                builder: (sheetContext) => SafeArea(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Select Pickup to Scan',
                            style: Theme.of(sheetContext).textTheme.titleLarge),
                        const SizedBox(height: 6),
                        Text('Choose which customer pickup you are collecting:',
                            style: Theme.of(sheetContext).textTheme.bodyMedium),
                        const SizedBox(height: 12),
                        ...upcoming.take(4).map((p) => ListTile(
                              leading: const IconBubble(Icons.qr_code_scanner_rounded),
                              title: Text('#${p.displayId} • ${p.customer}'),
                              subtitle: Text('${p.address} • ${p.time}'),
                              trailing: const Icon(Icons.chevron_right_rounded),
                              onTap: () {
                                Navigator.pop(sheetContext);
                                widget.appState.startPickup(p);
                                Navigator.of(context).pushNamed(
                                  AppRoutes.scanQr,
                                  arguments: p,
                                );
                              },
                            )),
                      ],
                    ),
                  ),
                ),
              );
            },
            child: const Icon(Icons.qr_code_scanner_rounded,
                color: Colors.white, size: 31),
          ),
        ),
      ),
      bottomNavigationBar: BottomAppBar(
        height: 78,
        padding: const EdgeInsets.symmetric(horizontal: 6),
        color: Colors.white,
        surfaceTintColor: Colors.transparent,
        elevation: 14,
        shadowColor: const Color(0x22101828),
        notchMargin: 8,
        shape: const CircularNotchedRectangle(),
        child: Row(
          children: [
            Expanded(
              child: _NavButton(
                icon: Icons.home_rounded,
                label: 'Home',
                selected: _index == 0,
                onTap: () => setState(() => _index = 0),
              ),
            ),
            Expanded(
              child: _NavButton(
                icon: Icons.calendar_month_rounded,
                label: 'Schedule',
                selected: _index == 1,
                onTap: () => setState(() => _index = 1),
              ),
            ),
            const SizedBox(width: 76),
            Expanded(
              child: _NavButton(
                icon: Icons.history_rounded,
                label: 'History',
                selected: _index == 3,
                onTap: () => setState(() => _index = 3),
              ),
            ),
            Expanded(
              child: _NavButton(
                icon: Icons.person_rounded,
                label: 'Profile',
                selected: _index == 4,
                onTap: () => setState(() => _index = 4),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _NavButton extends StatelessWidget {
  const _NavButton({
    required this.icon,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final color = selected ? AppColors.green : const Color(0xFF7B8491);
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 6),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, color: color, size: 25),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                color: color,
                fontSize: 11,
                fontWeight: selected ? FontWeight.w800 : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
