import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'core/app_theme.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/partner_signup_screen.dart';
import 'screens/auth/splash_screen.dart';
import 'screens/auth/welcome_screen.dart';
import 'screens/notifications/notifications_screen.dart';
import 'screens/orders/order_details_screen.dart';
import 'services/outside_notification/outside_notification.dart';
import 'state/app_controller.dart';
import 'widgets/app_shell.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
      systemNavigationBarColor: Colors.white,
      systemNavigationBarIconBrightness: Brightness.dark,
    ),
  );
  runApp(const LpgDeliveryApp());
}

class LpgDeliveryApp extends StatefulWidget {
  const LpgDeliveryApp({super.key});

  static final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();

  @override
  State<LpgDeliveryApp> createState() => _LpgDeliveryAppState();
}

class _LpgDeliveryAppState extends State<LpgDeliveryApp> {
  final _controller = AppController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      OutsideNotification.requestPermission();
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      controller: _controller,
      child: MaterialApp(
        navigatorKey: LpgDeliveryApp.navigatorKey,
        debugShowCheckedModeBanner: false,
        title: 'LPG Delivery Partner',
        theme: buildAppTheme(),
        themeMode: ThemeMode.light,
        initialRoute: '/',
        routes: {
          '/': (context) => const SplashScreen(),
          '/welcome': (context) => const WelcomeScreen(),
          '/login': (context) => const LoginScreen(),
          '/signup': (context) => const PartnerSignUpScreen(),
          '/home': (context) => const AppShell(initialTab: 0),
          '/orders': (context) => const AppShell(initialTab: 1),
          '/active': (context) => const AppShell(initialTab: 2),
          '/earnings': (context) => const AppShell(initialTab: 3),
          '/profile': (context) => const AppShell(initialTab: 4),
          '/notifications': (context) => const NotificationsScreen(),
        },
        onGenerateRoute: (settings) {
          final name = settings.name;
          if (name != null && name.startsWith('/orders/')) {
            final orderId = name.substring('/orders/'.length);
            return MaterialPageRoute(
              settings: settings,
              builder: (_) => OrderDetailsScreen(orderId: orderId),
            );
          }
          return null;
        },
      ),
    );
  }
}
