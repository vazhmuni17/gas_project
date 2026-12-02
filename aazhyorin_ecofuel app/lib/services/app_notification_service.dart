import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../app/routes.dart';
import '../models/notification_model.dart';
import '../providers/notification_provider.dart';
import 'api_service.dart';
import 'outside_notification/outside_notification.dart';
import '../widgets/in_app_notification_banner.dart';

class AppNotificationService {
  AppNotificationService._();

  static final ApiService _apiService = ApiService();

  /// Master notification dispatcher:
  /// 1. Saves to backend live API (/api/v1/notifications)
  /// 2. Fires Outside Notification (system/browser desktop notification)
  /// 3. Fires Inside Notification (animated floating in-app banner)
  /// 4. Updates NotificationProvider in real time
  static Future<void> dispatch({
    required String title,
    required String message,
    required String category, // 'ORDER', 'WALLET', 'OFFER', 'CONNECTION', 'ALERT'
    String? actionUrl,
    BuildContext? context,
  }) async {
    final now = DateTime.now();
    final notifId = 'NOTIF-${now.millisecondsSinceEpoch}';

    // 1. Post to backend live API
    try {
      await _apiService.createNotification({
        'id': notifId,
        'title': title,
        'message': message,
        'category': category.toUpperCase(),
        'actionUrl': actionUrl,
        'timestamp': now.toIso8601String(),
        'read': false,
      });
    } catch (e) {
      debugPrint('[AppNotificationService] backend error: $e');
    }

    // 2. Trigger Outside Notification (Browser/OS notification)
    try {
      OutsideNotification.show(
        title: title,
        body: message,
        tag: notifId,
      );
    } catch (e) {
      debugPrint('[AppNotificationService] outside notif error: $e');
    }

    // 3. Trigger Inside Notification (Floating In-App banner)
    try {
      InAppNotificationBanner.show(
        title: title,
        message: message,
        category: category,
        actionUrl: actionUrl,
      );
    } catch (e) {
      debugPrint('[AppNotificationService] inside banner error: $e');
    }

    // 4. Update provider state in real-time
    final targetCtx = context ?? AppRoutes.navigatorKey.currentContext;
    if (targetCtx != null) {
      try {
        final prov = targetCtx.read<NotificationProvider>();
        prov.addNotification(
          NotificationModel(
            id: notifId,
            title: title,
            message: message,
            category: category.toUpperCase(),
            timestamp: now,
            read: false,
            actionUrl: actionUrl,
          ),
        );
      } catch (_) {}
    }
  }

  // ─── 1. Gas Booking Notification ──────────────────────────────────────────
  static Future<void> notifyGasBooking({
    required String cylinderName,
    String? bookingId,
    String? deliveryDate,
    String? timeSlot,
    BuildContext? context,
  }) async {
    final idStr = bookingId != null ? ' #$bookingId' : '';
    final slotStr = timeSlot != null ? ' ($timeSlot)' : '';
    final dateStr = deliveryDate != null ? ' for $deliveryDate$slotStr' : '';

    await dispatch(
      title: 'Gas Cylinder Booking Confirmed! 🚚',
      message: 'Your refill booking$idStr for $cylinderName is confirmed$dateStr.',
      category: 'ORDER',
      actionUrl: AppRoutes.bookings,
      context: context,
    );
  }

  // ─── 2. New Gas Connection Notification ───────────────────────────────────
  static Future<void> notifyNewConnection({
    String? connectionType,
    String? applicationId,
    BuildContext? context,
  }) async {
    final typeStr = connectionType ?? 'EcoFuel Gas';
    final idStr = applicationId != null ? ' #$applicationId' : '';

    await dispatch(
      title: 'New Connection Application Submitted 📝',
      message: 'Your application$idStr for $typeStr connection has been received and is under engineering review.',
      category: 'CONNECTION',
      actionUrl: AppRoutes.bookings,
      context: context,
    );
  }

  // ─── 3. PP Plastic Order / Purchase Notification ───────────────────────────
  static Future<void> notifyPlasticOrder({
    required String plasticType,
    double? weight,
    double? creditAmount,
    BuildContext? context,
  }) async {
    final weightStr = weight != null ? ' ${weight.toStringAsFixed(1)} KG' : '';
    final creditStr = creditAmount != null ? ' (₹${creditAmount.toStringAsFixed(0)} estimated value)' : '';

    await dispatch(
      title: 'Eco-Plastic Order Placed ♻️',
      message: 'Your PP recycling request for$weightStr $plasticType$creditStr has been logged.',
      category: 'WALLET',
      actionUrl: AppRoutes.ppOrders,
      context: context,
    );
  }

  // ─── 4. PP Plastic Pickup Notification ────────────────────────────────────
  static Future<void> notifyPlasticPickup({
    String? pickupId,
    String? pickupDate,
    String? timeSlot,
    String? address,
    BuildContext? context,
  }) async {
    final idStr = pickupId != null ? ' #$pickupId' : '';
    final dateStr = pickupDate != null ? ' on $pickupDate' : '';
    final slotStr = timeSlot != null ? ' during $timeSlot' : '';

    await dispatch(
      title: 'Plastic Scrap Pickup Scheduled 🚛',
      message: 'Pickup$idStr scheduled$dateStr$slotStr. Our eco-collector will visit your doorstep.',
      category: 'ORDER',
      actionUrl: AppRoutes.ppOrders,
      context: context,
    );
  }

  // ─── 5. Complaint / Support Ticket Notification ───────────────────────────
  static Future<void> notifyComplaint({
    required String ticketNumber,
    required String subject,
    BuildContext? context,
  }) async {
    await dispatch(
      title: 'Support Complaint Registered 📋',
      message: 'Ticket #$ticketNumber ("$subject") logged. Our support team will resolve it within 24 hours.',
      category: 'ALERT',
      actionUrl: AppRoutes.complaints,
      context: context,
    );
  }

  // ─── 6. Gas Payment Pay Notification ──────────────────────────────────────
  static Future<void> notifyPayment({
    required double amount,
    required String paymentMethod,
    String? invoiceNumber,
    BuildContext? context,
  }) async {
    final invStr = invoiceNumber != null ? ' for Invoice $invoiceNumber' : '';

    await dispatch(
      title: 'Gas Payment Successful 💳',
      message: '₹${amount.toStringAsFixed(2)} paid via $paymentMethod$invStr. Receipt available in portal.',
      category: 'WALLET',
      actionUrl: AppRoutes.paymentPortal,
      context: context,
    );
  }
}
