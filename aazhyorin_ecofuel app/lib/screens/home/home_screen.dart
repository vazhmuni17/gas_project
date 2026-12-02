import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../app/routes.dart';
import '../../providers/auth_provider.dart';
import '../../providers/home_provider.dart';
import '../../providers/notification_provider.dart';
import '../../widgets/bottom_nav_bar.dart';
import '../../widgets/in_app_notification_banner.dart';
import '../../services/outside_notification/outside_notification.dart';
import 'home_banner.dart';
import 'quick_actions.dart';
import 'cylinder_preview.dart';

// Import the other tab screens
import '../bookings/bookings_screen.dart';
import '../plastic/plastic_pickup_screen.dart';
import '../plastic/pp_screen.dart';
import '../profile/profile_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentIndex = 0;

  static bool _hasShownWelcomeBanner = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<HomeProvider>().init();
      context.read<NotificationProvider>().init();
      if (!_hasShownWelcomeBanner) {
        _hasShownWelcomeBanner = true;
        Future.delayed(const Duration(milliseconds: 900), () {
          if (mounted) {
            InAppNotificationBanner.show(
              title: 'Welcome to Aazhyorin EcoFuel! 🌱',
              message: 'Bio-LPG delivery & recyclable plastic pickup at your doorstep.',
              category: 'ALERT',
            );
          }
        });
      }
    });
  }

  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  @override
  Widget build(BuildContext context) {
    final pages = [
      _buildHomePage(),
      const BookingsScreen(embedded: true),
      const PlasticPickupScreen(embedded: true),
      const PPScreen(embedded: true),
      const ProfileScreen(embedded: true),
    ];

    return Scaffold(
      body: pages[_currentIndex],
      bottomNavigationBar: BottomNavBar(
        currentIndex: _currentIndex,
        onTap: (i) => setState(() => _currentIndex = i),
      ),
    );
  }

  Widget _buildHomePage() {
    return SafeArea(
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: AppSizes.lg),
            // Greeting
            Padding(
              padding: const EdgeInsets.symmetric(
                  horizontal: AppSizes.screenPadding),
              child: Consumer<AuthProvider>(
                builder: (context, auth, _) {
                  final name = auth.user?.name.split(' ').first ?? 'User';
                  return Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Hello, $name! 👋',
                            style: const TextStyle(
                              fontSize: 24, // Slightly larger
                              fontWeight: FontWeight.w800, // Thicker
                              color: AppColors.primaryDark,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            _getGreeting(),
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w500,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                      Row(
                        children: [
                          Consumer<NotificationProvider>(
                            builder: (context, notifProvider, _) {
                              final unreadCount = notifProvider.unreadCount;
                              return Stack(
                                clipBehavior: Clip.none,
                                children: [
                                  IconButton(
                                    tooltip: 'Notifications',
                                    icon: const Icon(
                                      Icons.notifications_none,
                                      color: AppColors.textPrimary,
                                      size: 26,
                                    ),
                                    onPressed: () {
                                      OutsideNotification.requestPermission();
                                      Navigator.pushNamed(
                                        context,
                                        AppRoutes.notifications,
                                      );
                                    },
                                  ),
                                  if (unreadCount > 0)
                                    Positioned(
                                      right: 6,
                                      top: 6,
                                      child: Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 5,
                                          vertical: 2,
                                        ),
                                        constraints: const BoxConstraints(
                                          minWidth: 16,
                                          minHeight: 16,
                                        ),
                                        decoration: BoxDecoration(
                                          color: Colors.red.shade600,
                                          borderRadius: BorderRadius.circular(10),
                                          boxShadow: [
                                            BoxShadow(
                                              color: Colors.red.withOpacity(0.35),
                                              blurRadius: 4,
                                              offset: const Offset(0, 2),
                                            ),
                                          ],
                                        ),
                                        child: Center(
                                          child: Text(
                                            unreadCount > 9 ? '9+' : '$unreadCount',
                                            style: const TextStyle(
                                              color: Colors.white,
                                              fontSize: 9,
                                              fontWeight: FontWeight.bold,
                                              height: 1,
                                            ),
                                          ),
                                        ),
                                      ),
                                    ),
                                ],
                              );
                            },
                          ),
                          IconButton(
                            tooltip: 'EcoFuel Shop & Cart',
                            icon: const Icon(
                              Icons.shopping_cart_outlined,
                              color: AppColors.textPrimary,
                              size: 26,
                            ),
                            onPressed: () {
                              Navigator.pushNamed(context, AppRoutes.cart);
                            },
                          ),
                        ],
                      ),
                    ],
                  );
                },
              ),
            ),
            const SizedBox(height: AppSizes.xl),

            // Banner
            const HomeBanner(),
            const SizedBox(height: AppSizes.xxl),

            // Quick Actions
            const QuickActions(),
            const SizedBox(height: AppSizes.xxl),

            // Cylinders preview
            Consumer<HomeProvider>(
              builder: (context, home, _) {
                return CylinderPreview(cylinders: home.cylinders);
              },
            ),
            const SizedBox(height: AppSizes.xxl),
          ],
        ),
      ),
    );
  }
}
