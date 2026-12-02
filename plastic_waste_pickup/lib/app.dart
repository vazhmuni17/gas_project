import 'package:flutter/material.dart';

import 'core/app_routes.dart';
import 'core/app_state.dart';
import 'core/app_theme.dart';

class PlasticWastePickupApp extends StatelessWidget {
  const PlasticWastePickupApp({super.key, required this.appState});

  final AppState appState;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      navigatorKey: AppRoutes.navigatorKey,
      debugShowCheckedModeBanner: false,
      title: 'Plastic Waste Pickup',
      theme: AppTheme.light,
      themeMode: ThemeMode.light,
      initialRoute: AppRoutes.splash,
      onGenerateRoute: (settings) => AppRoutes.generateRoute(settings, appState),
      onUnknownRoute: (settings) => AppRoutes.generateRoute(
        RouteSettings(name: '/not-found', arguments: settings.name),
        appState,
      ),
    );
  }
}
