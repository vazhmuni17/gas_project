import 'package:flutter/material.dart';

import '../core/app_theme.dart';
import '../screens/earnings/earnings_screen.dart';
import '../screens/home/home_screen.dart';
import '../screens/orders/new_order_screen.dart';
import '../screens/orders/orders_screen.dart';
import '../screens/profile/profile_screen.dart';
import '../services/web_route_sync.dart';
import '../state/app_controller.dart';

class AppShell extends StatefulWidget {
  const AppShell({super.key, this.initialTab});

  final int? initialTab;

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  static const _tabRoutes = ['/home', '/orders', '/active', '/earnings', '/profile'];

  static const _screens = <Widget>[
    HomeScreen(),
    OrdersScreen(),
    NewOrderScreen(),
    EarningsScreen(),
    ProfileScreen(),
  ];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final controller = AppScope.of(context);
      if (widget.initialTab != null && widget.initialTab != controller.tabIndex) {
        controller.setTab(widget.initialTab!);
      }
      _syncBrowserRoute(controller.tabIndex);
    });
  }

  void _syncBrowserRoute(int index) {
    if (index >= 0 && index < _tabRoutes.length) {
      final route = _tabRoutes[index];
      syncBrowserRoute(route);
    }
  }

  void _onTabTapped(AppController controller, int index) {
    controller.setTab(index);
    _syncBrowserRoute(index);
  }

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _syncBrowserRoute(controller.tabIndex);
    });
    return Scaffold(
      body: IndexedStack(index: controller.tabIndex, children: _screens),
      bottomNavigationBar: SafeArea(
        top: false,
        child: Container(
          height: 76,
          margin: const EdgeInsets.fromLTRB(14, 4, 14, 10),
          padding: const EdgeInsets.symmetric(horizontal: 7),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: AppColors.line),
            boxShadow: const [
              BoxShadow(color: Color(0x15000000), blurRadius: 22, offset: Offset(0, 8)),
            ],
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _NavItem(
                icon: Icons.home_rounded,
                label: 'Home',
                selected: controller.tabIndex == 0,
                onTap: () => _onTabTapped(controller, 0),
              ),
              _NavItem(
                icon: Icons.assignment_outlined,
                label: 'Orders',
                selected: controller.tabIndex == 1,
                onTap: () => _onTabTapped(controller, 1),
              ),
              _NewOrderButton(
                selected: controller.tabIndex == 2,
                onTap: () => _onTabTapped(controller, 2),
              ),
              _NavItem(
                icon: Icons.account_balance_wallet_outlined,
                label: 'Earnings',
                selected: controller.tabIndex == 3,
                onTap: () => _onTabTapped(controller, 3),
              ),
              _NavItem(
                icon: Icons.person_outline_rounded,
                label: 'Profile',
                selected: controller.tabIndex == 4,
                onTap: () => _onTabTapped(controller, 4),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _NavItem extends StatelessWidget {
  const _NavItem({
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
  Widget build(BuildContext context) => Expanded(
        child: InkResponse(
          onTap: onTap,
          radius: 32,
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, color: selected ? AppColors.red : AppColors.muted, size: 24),
              const SizedBox(height: 2),
              Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  color: selected ? AppColors.red : AppColors.muted,
                  fontSize: 10.5,
                  fontWeight: selected ? FontWeight.w800 : FontWeight.w600,
                ),
              ),
            ],
          ),
        ),
      );
}

class _NewOrderButton extends StatelessWidget {
  const _NewOrderButton({required this.selected, required this.onTap});

  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Expanded(
        child: InkResponse(
          onTap: onTap,
          radius: 42,
          child: OverflowBox(
            maxHeight: 90,
            alignment: Alignment.center,
            child: Transform.translate(
              offset: const Offset(0, -10),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    width: 52,
                    height: 52,
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: AppColors.red,
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white, width: 3.5),
                      boxShadow: const [
                        BoxShadow(color: Color(0x3DED1C24), blurRadius: 14, offset: Offset(0, 5)),
                      ],
                    ),
                    child: Image.asset('assets/images/cylinder.png', fit: BoxFit.contain),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'Active',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: selected ? AppColors.red : AppColors.muted,
                      fontSize: 10.5,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
}
