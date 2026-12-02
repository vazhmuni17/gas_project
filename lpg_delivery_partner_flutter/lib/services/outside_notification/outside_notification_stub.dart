import 'package:flutter/services.dart';

const MethodChannel _channel = MethodChannel('com.aazhyorin.notifications');

Future<bool> requestOutsideNotificationPermissionPlatform() async {
  try {
    final res = await _channel.invokeMethod<bool>('requestPermission');
    return res ?? true;
  } catch (_) {
    return true;
  }
}

Future<bool> isOutsideNotificationPermissionGrantedPlatform() async {
  try {
    final res = await _channel.invokeMethod<bool>('isPermissionGranted');
    return res ?? true;
  } catch (_) {
    return true;
  }
}

Future<void> showOutsideNotificationPlatform({
  required String title,
  required String body,
  String? iconUrl,
  String? tag,
}) async {
  try {
    await _channel.invokeMethod('showNotification', {
      'title': title,
      'body': body,
      'tag': tag ?? 'delivery_partner_notification',
    });
  } catch (_) {}
}

void playNotificationChimePlatform() {}
