import 'outside_notification_stub.dart'
    if (dart.library.html) 'outside_notification_web.dart';

class OutsideNotification {
  OutsideNotification._();

  /// Prompts the browser/OS for notification permission
  static Future<bool> requestPermission() =>
      requestOutsideNotificationPermissionPlatform();

  /// Checks if notification permission is granted
  static Future<bool> isPermissionGranted() =>
      isOutsideNotificationPermissionGrantedPlatform();

  /// Displays an OS-level or Browser Desktop notification outside the app
  static Future<void> show({
    required String title,
    required String body,
    String? iconUrl,
    String? tag,
  }) =>
      showOutsideNotificationPlatform(
        title: title,
        body: body,
        iconUrl: iconUrl,
        tag: tag,
      );
}
