import 'package:flutter/foundation.dart';
import '../models/delivery_order.dart';
import '../widgets/in_app_notification_banner.dart';
import 'outside_notification/outside_notification.dart';

class AppNotificationService {
  AppNotificationService._();
  static final AppNotificationService instance = AppNotificationService._();

  Future<void> dispatch({
    required String title,
    required String message,
    InAppNotificationType type = InAppNotificationType.info,
    VoidCallback? onTap,
    String? tag,
  }) async {
    try {
      // 1. Outside / Native desktop browser notification
      await OutsideNotification.show(
        title: title,
        body: message,
        tag: tag ?? 'lpg_partner_${DateTime.now().millisecondsSinceEpoch}',
      );
    } catch (e) {
      debugPrint('[AppNotificationService] outside error: $e');
    }

    try {
      // 2. Animated floating inside in-app banner
      InAppNotificationBanner.show(
        title: title,
        message: message,
        type: type,
        onTap: onTap,
      );
    } catch (e) {
      debugPrint('[AppNotificationService] inside banner error: $e');
    }
  }

  void notifyOrderAssigned(DeliveryOrder order) {
    dispatch(
      title: 'New LPG Delivery Assigned 📦',
      message: 'Order #${order.id} for ${order.customer} (${order.cylinderWeight}). Destination: ${order.address}',
      type: InAppNotificationType.order,
      tag: 'order_assigned_${order.apiId}',
    );
  }

  void notifyOrderAccepted(DeliveryOrder order) {
    dispatch(
      title: 'Order Accepted ✅',
      message: 'You accepted Order #${order.id}. Head towards the customer location when ready.',
      type: InAppNotificationType.success,
      tag: 'order_accepted_${order.apiId}',
    );
  }

  void notifyOutForDelivery(DeliveryOrder order) {
    dispatch(
      title: 'Out for Delivery 🚚',
      message: 'Delivery started for Order #${order.id}. Navigating to ${order.landmark.isNotEmpty ? order.landmark : order.address}.',
      type: InAppNotificationType.info,
      tag: 'order_out_${order.apiId}',
    );
  }

  void notifyReachedCustomer(DeliveryOrder order) {
    dispatch(
      title: 'Arrived at Location 📍',
      message: 'Reached ${order.customer}\'s address. Verify cylinder code before delivery.',
      type: InAppNotificationType.info,
      tag: 'order_reached_${order.apiId}',
    );
  }

  void notifyCylinderVerified(DeliveryOrder order) {
    dispatch(
      title: 'Cylinder Code Verified 🔒',
      message: 'Cylinder ${order.cylinderCode ?? ''} verified for Order #${order.id}. Handover cylinder and collect payment.',
      type: InAppNotificationType.success,
      tag: 'order_verified_${order.apiId}',
    );
  }

  void notifyDeliveryCompleted(DeliveryOrder order) {
    dispatch(
      title: 'Delivery Completed 🎉',
      message: 'Order #${order.id} delivered! ₹${order.earning} earned and credited to your wallet.',
      type: InAppNotificationType.success,
      tag: 'order_completed_${order.apiId}',
    );
  }

  void notifyDeliveryCancelled(DeliveryOrder order, [String? reason]) {
    final note = reason != null && reason.trim().isNotEmpty ? ': $reason' : '';
    dispatch(
      title: 'Delivery Cancelled ⚠️',
      message: 'Order #${order.id} was marked as cancelled$note.',
      type: InAppNotificationType.warning,
      tag: 'order_cancelled_${order.apiId}',
    );
  }
}
