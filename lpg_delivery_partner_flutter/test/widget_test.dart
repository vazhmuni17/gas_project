import 'package:flutter_test/flutter_test.dart';
import 'package:lpg_delivery_partner/models/delivery_order.dart';

void main() {
  test('backend order keeps database id separate from booking number', () {
    final order = DeliveryOrder.fromJson({
      'id': '4d11f7c7-uuid',
      'bookingNumber': 'LPG-1042',
      'status': 'OUT_FOR_DELIVERY',
      'amount': 1050,
    });

    expect(order.apiId, '4d11f7c7-uuid');
    expect(order.id, 'LPG-1042');
    expect(order.status, DeliveryStatus.outForDelivery);
    expect(order.amount, 1050);
  });
}
