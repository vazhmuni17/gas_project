import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../models/pickup.dart';
import '../widgets/in_app_notification_banner.dart';
import 'outside_notification/outside_notification.dart';

class AppNotificationItem {
  final String id;
  final String title;
  final String message;
  final InAppNotificationType type;
  final DateTime timestamp;
  bool isRead;

  AppNotificationItem({
    required this.id,
    required this.title,
    required this.message,
    required this.type,
    required this.timestamp,
    this.isRead = false,
  });
}

class AppNotificationService {
  AppNotificationService._();
  static final AppNotificationService instance = AppNotificationService._();

  static const String _backendNotifUrl = 'http://localhost:8082/api/v1/notifications';

  final List<AppNotificationItem> _history = [];
  List<AppNotificationItem> get history => List.unmodifiable(_history);

  final ValueNotifier<int> unreadCount = ValueNotifier<int>(0);

  void markAllAsRead() {
    for (final item in _history) {
      item.isRead = true;
    }
    unreadCount.value = 0;
  }

  void markAsRead(String id) {
    final item = _history.firstWhere((it) => it.id == id, orElse: () => _history.first);
    if (!item.isRead) {
      item.isRead = true;
      final remaining = _history.where((it) => !it.isRead).length;
      unreadCount.value = remaining;
    }
  }

  Future<void> dispatch({
    required String title,
    required String message,
    InAppNotificationType type = InAppNotificationType.info,
    VoidCallback? onTap,
    String? tag,
  }) async {
    final notifId = tag ?? 'notif_${DateTime.now().millisecondsSinceEpoch}';

    // 1. Record in local memory history
    final newItem = AppNotificationItem(
      id: notifId,
      title: title,
      message: message,
      type: type,
      timestamp: DateTime.now(),
      isRead: false,
    );
    _history.insert(0, newItem);
    unreadCount.value = _history.where((it) => !it.isRead).length;

    // 2. Play audible audio chime and trigger Outside notification (browser / desktop OS notification)
    try {
      await OutsideNotification.show(
        title: title,
        body: message,
        tag: notifId,
      );
    } catch (e) {
      debugPrint('[AppNotificationService] outside error: $e');
    }

    // 3. Animated floating inside in-app banner
    try {
      InAppNotificationBanner.show(
        title: title,
        message: message,
        type: type,
        onTap: onTap,
      );
    } catch (e) {
      debugPrint('[AppNotificationService] inside banner error: $e');
    }

    // 4. Optionally synchronize to backend notifications endpoint
    try {
      http.post(
        Uri.parse(_backendNotifUrl),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'id': notifId,
          'title': title,
          'message': message,
          'category': 'PICKUP',
          'timestamp': DateTime.now().toIso8601String(),
          'read': false,
        }),
      ).timeout(const Duration(seconds: 3)).catchError((_) {});
    } catch (_) {}
  }

  void notifyPickupAssigned(Pickup pickup) {
    dispatch(
      title: 'New Plastic Waste Pickup Assigned ♻️',
      message: 'Pickup #${pickup.displayId} for ${pickup.customer} (${pickup.wasteType}, ${pickup.expectedWeight}). Address: ${pickup.address}',
      type: InAppNotificationType.pickup,
      tag: 'pickup_assigned_${pickup.id}',
    );
  }

  void notifyPickupStarted(Pickup pickup) {
    dispatch(
      title: 'Pickup Started 🚚',
      message: 'Heading towards ${pickup.customer}\'s location for Pickup #${pickup.displayId}.',
      type: InAppNotificationType.info,
      tag: 'pickup_started_${pickup.id}',
    );
  }

  void notifyArrivedAtLocation(Pickup pickup) {
    dispatch(
      title: 'Arrived at Customer Location 📍',
      message: 'Reached ${pickup.customer}\'s location. Verify plastic waste and scan QR.',
      type: InAppNotificationType.info,
      tag: 'pickup_arrived_${pickup.id}',
    );
  }

  void notifyScrapVerified(Pickup pickup, String wasteType, String weight) {
    dispatch(
      title: 'Waste Verified & Weighed ⚖️',
      message: '$weight of $wasteType verified for #${pickup.displayId}.',
      type: InAppNotificationType.success,
      tag: 'pickup_verified_${pickup.id}',
    );
  }

  void notifyPickupCompleted({
    required String displayId,
    required String customer,
    required double earnings,
    required int points,
    required String weight,
  }) {
    dispatch(
      title: 'Pickup Completed 🎉',
      message: 'Pickup #$displayId completed! $weight collected. ₹${earnings.toStringAsFixed(0)} earned (+$points EcoPoints).',
      type: InAppNotificationType.success,
      tag: 'pickup_completed_$displayId',
    );
  }

  void notifyPickupCancelled(Pickup pickup, [String? reason]) {
    final note = reason != null && reason.trim().isNotEmpty ? ': $reason' : '';
    dispatch(
      title: 'Pickup Cancelled ⚠️',
      message: 'Pickup #${pickup.displayId} cancelled$note.',
      type: InAppNotificationType.warning,
      tag: 'pickup_cancelled_${pickup.id}',
    );
  }

  void notifyPickupFailed(Pickup pickup, [String? reason]) {
    final note = reason != null && reason.trim().isNotEmpty ? ': $reason' : '';
    dispatch(
      title: 'Pickup Marked as Failed ❌',
      message: 'Pickup #${pickup.displayId} failed to complete$note.',
      type: InAppNotificationType.warning,
      tag: 'pickup_failed_${pickup.id}',
    );
  }
}
