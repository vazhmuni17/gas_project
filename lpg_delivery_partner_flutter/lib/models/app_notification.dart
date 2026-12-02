import 'delivery_order.dart';

class AppNotification {
  const AppNotification({
    required this.id,
    required this.title,
    required this.message,
    required this.createdAt,
    required this.type,
    required this.read,
    this.orderId,
  });

  final String id;
  final String title;
  final String message;
  final DateTime? createdAt;
  final String type;
  final bool read;
  final String? orderId;

  factory AppNotification.fromJson(Map<String, dynamic> json) => AppNotification(
        id: (json['id'] ?? '').toString(),
        title: (json['title'] ?? '').toString(),
        message: (json['message'] ?? json['body'] ?? '').toString(),
        createdAt: DateTime.tryParse((json['createdAt'] ?? '').toString()),
        type: (json['type'] ?? 'INFO').toString().toUpperCase(),
        read: json['read'] == true || json['isRead'] == true,
        orderId: json['orderId']?.toString(),
      );

  factory AppNotification.fromOrder(DeliveryOrder order) {
    final status = order.status;
    final title = switch (status) {
      DeliveryStatus.assigned || DeliveryStatus.upcoming => 'LPG delivery assigned',
      DeliveryStatus.confirmed => 'Order accepted',
      DeliveryStatus.outForDelivery => 'Delivery in progress',
      DeliveryStatus.reached => 'Customer location reached',
      DeliveryStatus.customerVerified => 'Customer verified',
      DeliveryStatus.cylinderVerified => 'Cylinder verified',
      DeliveryStatus.completed => 'Delivery completed',
      DeliveryStatus.cancelled => 'Delivery cancelled',
    };
    return AppNotification(
      id: 'order-${order.apiId}-${status.name}',
      title: title,
      message: 'Order #${order.id}${order.customer.isEmpty ? '' : ' • ${order.customer}'}',
      createdAt: order.updatedAt ?? order.createdAt,
      type: status.name.toUpperCase(),
      read: status == DeliveryStatus.completed || status == DeliveryStatus.cancelled,
      orderId: order.id,
    );
  }
}
