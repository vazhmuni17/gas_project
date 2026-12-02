import 'outside_notification_stub.dart'
    if (dart.library.html) 'outside_notification_web.dart';

class OutsideNotification {
  OutsideNotification._();

  static Future<bool> requestPermission() =>
      requestOutsideNotificationPermissionPlatform();

  static Future<bool> isPermissionGranted() =>
      isOutsideNotificationPermissionGrantedPlatform();

  static void playChime() =>
      playNotificationChimePlatform();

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
