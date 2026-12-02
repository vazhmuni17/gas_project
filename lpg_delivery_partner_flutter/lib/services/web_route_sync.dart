import 'package:flutter/services.dart';
import 'web_route_sync_stub.dart'
    if (dart.library.html) 'web_route_sync_web.dart';

void syncBrowserRoute(String route) {
  try {
    SystemNavigator.routeInformationUpdated(uri: Uri.parse(route));
  } catch (_) {}
  updateWebUrl(route);
}
