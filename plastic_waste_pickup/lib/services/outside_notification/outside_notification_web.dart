// ignore_for_file: avoid_web_libraries_in_flutter

import 'dart:html' as html;
import 'package:flutter/foundation.dart';

Future<bool> isOutsideNotificationPermissionGrantedPlatform() async {
  try {
    if (!html.Notification.supported) return false;
    return html.Notification.permission == 'granted';
  } catch (_) {
    return false;
  }
}

Future<bool> requestOutsideNotificationPermissionPlatform() async {
  try {
    if (!html.Notification.supported) return false;
    if (html.Notification.permission == 'granted') return true;
    final res = await html.Notification.requestPermission();
    return res == 'granted';
  } catch (e) {
    debugPrint('[OutsideNotification] requestPermission error: $e');
    return false;
  }
}

void playNotificationChimePlatform() {}

Future<void> showOutsideNotificationPlatform({
  required String title,
  required String body,
  String? iconUrl,
  String? tag,
}) async {
  try {
    if (!html.Notification.supported) return;

    // Check permission or request
    String perm = html.Notification.permission ?? 'default';
    if (perm != 'granted') {
      try {
        final res = await html.Notification.requestPermission();
        perm = res;
      } catch (_) {}
    }

    if (perm == 'granted') {
      // Try Service Worker registration first (standard for modern browsers/PWA)
      bool shownWithSw = false;
      try {
        final sw = html.window.navigator.serviceWorker;
        if (sw != null) {
          final reg = await sw.ready;
          if (reg != null) {
            await reg.showNotification(title, {
              'body': body,
              'icon': iconUrl ?? 'assets/images/plastic_logo.png',
              'badge': 'assets/images/plastic_logo.png',
              'tag': tag ?? 'plastic_pickup_${DateTime.now().millisecondsSinceEpoch}',
              'renotify': true,
            });
            shownWithSw = true;
          }
        }
      } catch (swErr) {
        debugPrint('[OutsideNotification] service worker not used: $swErr');
      }

      // If service worker isn't registered, fallback to direct Notification
      if (!shownWithSw) {
        try {
          final notif = html.Notification(
            title,
            body: body,
            icon: iconUrl ?? 'assets/images/plastic_logo.png',
            tag: tag ?? 'plastic_pickup_notification',
          );

          notif.onClick.listen((_) {
            try {
              notif.close();
            } catch (_) {}
          });
        } catch (notifErr) {
          debugPrint('[OutsideNotification] Direct Notification error: $notifErr');
        }
      }
    }
  } catch (e) {
    debugPrint('[OutsideNotification] show error: $e');
  }
}
