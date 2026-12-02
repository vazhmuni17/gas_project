import 'package:flutter/material.dart';

import '../models/pickup.dart';
import '../screens/auth_screen.dart';
import '../screens/history_screen.dart';
import '../screens/home_schedule_screens.dart';
import '../screens/pickup_flow_screens.dart';
import '../screens/profile_screens.dart';
import '../widgets/main_shell.dart';
import 'app_state.dart';
import 'app_theme.dart';

/// Centralized, path-based routing definition for Plastic Waste Pickup app.
/// Every screen is mapped to a distinct URL/route path.
class AppRoutes {
  AppRoutes._();

  static final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();

  // ---------------------------------------------------------
  // Auth & Onboarding Routes
  // ---------------------------------------------------------
  static const String splash = '/';
  static const String welcome = '/welcome';
  static const String login = '/login';
  static const String otpLogin = '/otp-login';
  static const String forgotPassword = '/forgot-password';
  static const String signUp = '/signup';
  static const String partnerSignUp = '/partner-signup';
  static const String register = '/register'; // alias for partnerSignUp
  static const String partnerStatus = '/partner-status';

  // ---------------------------------------------------------
  // Main Navigation Shell & Core Tabs
  // ---------------------------------------------------------
  static const String main = '/main';
  static const String home = '/home';
  static const String schedule = '/schedule';
  static const String history = '/history';
  static const String profile = '/profile';
  static const String notifications = '/notifications';

  // ---------------------------------------------------------
  // Profile Management Pages
  // ---------------------------------------------------------
  static const String personalInfo = '/profile/personal-info';
  static const String documentInfo = '/profile/documents';
  static const String vehicleInfo = '/profile/vehicle-info';
  static const String earnings = '/profile/earnings';
  static const String performance = '/profile/performance';
  static const String bankDetails = '/profile/bank-details';
  static const String support = '/profile/support';
  static const String settings = '/profile/settings';

  // ---------------------------------------------------------
  // Pickup Operations Flow
  // ---------------------------------------------------------
  static const String pickupDetails = '/pickup/details';
  static const String mapNavigation = '/pickup/navigation';
  static const String startPickup = '/pickup/start';
  static const String scanQr = '/pickup/scan-qr';
  static const String enterDetails = '/pickup/enter-details';
  static const String addPhotos = '/pickup/photos';
  static const String confirmDetails = '/pickup/confirm';
  static const String pickupCompleted = '/pickup/completed';
  static const String failedPickup = '/pickup/failed';
  static const String historyDetails = '/history/details';

  // ---------------------------------------------------------
  // Route Generator
  // ---------------------------------------------------------
  static Route<dynamic> generateRoute(
    RouteSettings routeSettings,
    AppState appState,
  ) {
    final rawName = routeSettings.name ?? splash;
    final uri = Uri.parse(rawName);
    final path = uri.path.isEmpty ? splash : uri.path;
    final query = uri.queryParameters;

    Widget page;

    switch (path) {
      // 1. Auth & Onboarding
      case splash:
        page = SplashScreen(appState: appState);
        break;

      case welcome:
        page = WelcomeAuthScreen(appState: appState);
        break;

      case login:
        page = LoginScreen(appState: appState);
        break;

      case otpLogin:
        final initialMobile = (routeSettings.arguments as String?) ??
            query['mobile'] ??
            query['phone'] ??
            '';
        page = OtpLoginScreen(
          appState: appState,
          initialMobile: initialMobile,
        );
        break;

      case forgotPassword:
        page = const ForgotPasswordScreen();
        break;

      case signUp:
        page = SignUpScreen(appState: appState);
        break;

      case partnerSignUp:
      case register:
        page = PartnerSignUpScreen(appState: appState);
        break;

      case partnerStatus:
        final data = (routeSettings.arguments as Map<String, dynamic>?) ??
            appState.activePartnerApplication ??
            <String, dynamic>{
              'status': 'PENDING',
              'fullName': appState.agentName,
              'partnershipType': 'Individual Driver',
            };
        page = PartnerApplicationStatusScreen(
          appState: appState,
          applicationData: data,
        );
        break;

      // 2. Main Shell & Tabs
      case main:
        final initialIndex = (routeSettings.arguments as int?) ??
            int.tryParse(query['tab'] ?? '') ??
            0;
        page = MainShell(
          appState: appState,
          initialIndex: initialIndex,
        );
        break;

      case home:
        page = MainShell(
          appState: appState,
          initialIndex: 0,
        );
        break;

      case schedule:
        page = MainShell(
          appState: appState,
          initialIndex: 1,
        );
        break;

      case history:
        page = MainShell(
          appState: appState,
          initialIndex: 3,
        );
        break;

      case profile:
        page = MainShell(
          appState: appState,
          initialIndex: 4,
        );
        break;

      case notifications:
        page = NotificationsScreen(appState: appState);
        break;

      // 3. Profile Sub-pages
      case personalInfo:
        page = PersonalInformationScreen(appState: appState);
        break;

      case documentInfo:
        page = DocumentInformationScreen(appState: appState);
        break;

      case vehicleInfo:
        page = VehicleInformationScreen(appState: appState);
        break;

      case earnings:
        page = EarningsScreen(appState: appState);
        break;

      case performance:
        page = PerformanceScreen(appState: appState);
        break;

      case bankDetails:
        page = BankDetailsScreen(appState: appState);
        break;

      case support:
        page = const SupportScreen();
        break;

      case AppRoutes.settings:
        page = const SettingsScreen();
        break;

      // 4. Pickup Operations Flow
      case pickupDetails:
        final pickup = _resolvePickup(routeSettings.arguments, query, appState);
        page = PickupDetailsScreen(appState: appState, pickup: pickup);
        break;

      case mapNavigation:
        final pickup = _resolvePickup(routeSettings.arguments, query, appState);
        page = MapNavigationScreen(appState: appState, pickup: pickup);
        break;

      case startPickup:
        final pickup = _resolvePickup(routeSettings.arguments, query, appState);
        page = StartPickupScreen(appState: appState, pickup: pickup);
        break;

      case scanQr:
        final pickup = _resolvePickup(routeSettings.arguments, query, appState);
        page = ScanQrScreen(appState: appState, pickup: pickup);
        break;

      case enterDetails:
        final pickup = _resolvePickup(routeSettings.arguments, query, appState);
        page = EnterDetailsScreen(appState: appState, pickup: pickup);
        break;

      case addPhotos:
        final draft = _resolveDraft(routeSettings.arguments, query, appState);
        page = AddPhotosScreen(appState: appState, draft: draft);
        break;

      case confirmDetails:
        final draft = _resolveDraft(routeSettings.arguments, query, appState);
        page = ConfirmDetailsScreen(appState: appState, draft: draft);
        break;

      case pickupCompleted:
        final pickupId = _resolvePickupId(routeSettings.arguments, query, appState);
        page = PickupCompletedScreen(appState: appState, pickupId: pickupId);
        break;

      case failedPickup:
        final pickup = _resolvePickup(routeSettings.arguments, query, appState);
        page = FailedPickupScreen(appState: appState, pickup: pickup);
        break;

      case historyDetails:
        final pickup = _resolvePickup(routeSettings.arguments, query, appState);
        page = PickupHistoryDetailsScreen(pickup: pickup);
        break;

      // Fallback 404
      default:
        page = NotFoundScreen(requestedPath: path, appState: appState);
        break;
    }

    return MaterialPageRoute<dynamic>(
      settings: routeSettings,
      builder: (_) => page,
    );
  }

  // ---------------------------------------------------------
  // Resolvers with Safe Fallbacks for Direct URL Navigation
  // ---------------------------------------------------------
  static Pickup _resolvePickup(
    Object? args,
    Map<String, String> query,
    AppState appState,
  ) {
    if (args is Pickup) return args;
    if (args is PickupDraft) return args.pickup;

    final id = query['id'] ?? (args is String ? args : null);
    if (id != null && id.isNotEmpty) {
      return appState.refreshed(id);
    }

    return appState.activePickup;
  }

  static PickupDraft _resolveDraft(
    Object? args,
    Map<String, String> query,
    AppState appState,
  ) {
    if (args is PickupDraft) return args;
    if (args is Pickup) return PickupDraft(pickup: args);

    final pickup = _resolvePickup(args, query, appState);
    return PickupDraft(pickup: pickup);
  }

  static String _resolvePickupId(
    Object? args,
    Map<String, String> query,
    AppState appState,
  ) {
    if (args is String && args.isNotEmpty) return args;
    if (args is Pickup) return args.id;
    if (args is PickupDraft) return args.pickup.id;
    if (query['id'] != null && query['id']!.isNotEmpty) return query['id']!;
    return appState.activePickup.id;
  }

  // ---------------------------------------------------------
  // Strongly Typed Navigation Helpers
  // ---------------------------------------------------------
  static Future<T?> push<T extends Object?>(
    BuildContext context,
    String routeName, {
    Object? arguments,
  }) {
    return Navigator.of(context).pushNamed<T>(
      routeName,
      arguments: arguments,
    );
  }

  static Future<T?> pushReplacement<T extends Object?, TO extends Object?>(
    BuildContext context,
    String routeName, {
    Object? arguments,
    TO? result,
  }) {
    return Navigator.of(context).pushReplacementNamed<T, TO>(
      routeName,
      arguments: arguments,
      result: result,
    );
  }

  static Future<T?> pushAndRemoveUntil<T extends Object?>(
    BuildContext context,
    String newRouteName,
    RoutePredicate predicate, {
    Object? arguments,
  }) {
    return Navigator.of(context).pushNamedAndRemoveUntil<T>(
      newRouteName,
      predicate,
      arguments: arguments,
    );
  }

  // Convenience Page Transitions
  static Future<void> toHome(BuildContext context) =>
      pushAndRemoveUntil(context, home, (route) => false);

  static Future<void> toLogin(BuildContext context) =>
      pushReplacement(context, login);

  static Future<void> toWelcome(BuildContext context) =>
      pushAndRemoveUntil(context, welcome, (route) => false);

  static Future<void> toOtpLogin(BuildContext context, {String initialMobile = ''}) =>
      push(context, otpLogin, arguments: initialMobile);

  static Future<void> toForgotPassword(BuildContext context) =>
      push(context, forgotPassword);

  static Future<void> toSignUp(BuildContext context) =>
      push(context, signUp);

  static Future<void> toPartnerSignUp(BuildContext context) =>
      push(context, partnerSignUp);

  static Future<void> toPartnerStatus(
    BuildContext context, {
    Map<String, dynamic>? applicationData,
  }) =>
      push(context, partnerStatus, arguments: applicationData);

  static Future<void> toSchedule(BuildContext context) =>
      push(context, schedule);

  static Future<void> toHistory(BuildContext context) =>
      push(context, history);

  static Future<void> toProfile(BuildContext context) =>
      push(context, profile);

  static Future<void> toNotifications(BuildContext context) =>
      push(context, notifications);

  static Future<void> toPersonalInfo(BuildContext context) =>
      push(context, personalInfo);

  static Future<void> toDocumentInfo(BuildContext context) =>
      push(context, documentInfo);

  static Future<void> toVehicleInfo(BuildContext context) =>
      push(context, vehicleInfo);

  static Future<void> toEarnings(BuildContext context) =>
      push(context, earnings);

  static Future<void> toPerformance(BuildContext context) =>
      push(context, performance);

  static Future<void> toBankDetails(BuildContext context) =>
      push(context, bankDetails);

  static Future<void> toSupport(BuildContext context) =>
      push(context, support);

  static Future<void> toSettings(BuildContext context) =>
      push(context, settings);

  static Future<void> toPickupDetails(BuildContext context, Pickup pickup) =>
      push(context, pickupDetails, arguments: pickup);

  static Future<void> toMapNavigation(BuildContext context, Pickup pickup) =>
      push(context, mapNavigation, arguments: pickup);

  static Future<void> toStartPickup(BuildContext context, Pickup pickup) =>
      push(context, startPickup, arguments: pickup);

  static Future<void> toScanQr(BuildContext context, Pickup pickup) =>
      push(context, scanQr, arguments: pickup);

  static Future<void> toEnterDetails(BuildContext context, Pickup pickup) =>
      push(context, enterDetails, arguments: pickup);

  static Future<void> toAddPhotos(BuildContext context, PickupDraft draft) =>
      push(context, addPhotos, arguments: draft);

  static Future<void> toConfirmDetails(BuildContext context, PickupDraft draft) =>
      push(context, confirmDetails, arguments: draft);

  static Future<void> toPickupCompleted(BuildContext context, String pickupId) =>
      pushReplacement(context, pickupCompleted, arguments: pickupId);

  static Future<void> toFailedPickup(BuildContext context, Pickup pickup) =>
      push(context, failedPickup, arguments: pickup);

  static Future<void> toHistoryDetails(BuildContext context, Pickup pickup) =>
      push(context, historyDetails, arguments: pickup);
}

/// Fallback 404 Screen for unknown paths
class NotFoundScreen extends StatelessWidget {
  const NotFoundScreen({
    super.key,
    required this.requestedPath,
    required this.appState,
  });

  final String requestedPath;
  final AppState appState;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Page Not Found'),
        backgroundColor: Colors.white,
        elevation: 0,
        foregroundColor: AppColors.greenDark,
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 90,
                height: 90,
                decoration: const BoxDecoration(
                  color: AppColors.greenPale,
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.explore_off_rounded,
                  size: 46,
                  color: AppColors.greenDark,
                ),
              ),
              const SizedBox(height: 20),
              const Text(
                '404 - Page Not Found',
                style: TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                  color: AppColors.greenDark,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                'Route path "$requestedPath" was not recognized or has moved.',
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 14,
                  color: AppColors.muted,
                  height: 1.4,
                ),
              ),
              const SizedBox(height: 28),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.green,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                onPressed: () => AppRoutes.toHome(context),
                icon: const Icon(Icons.home_rounded),
                label: const Text(
                  'Return to Home',
                  style: TextStyle(fontWeight: FontWeight.w700),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
