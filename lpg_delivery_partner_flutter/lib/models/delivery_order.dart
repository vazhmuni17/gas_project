enum DeliveryStatus {
  assigned,
  upcoming,
  confirmed,
  outForDelivery,
  reached,
  customerVerified,
  cylinderVerified,
  completed,
  cancelled,
}

class DeliveryOrder {
  const DeliveryOrder({
    required this.apiId,
    required this.id,
    required this.customer,
    required this.phone,
    required this.address,
    required this.landmark,
    required this.time,
    required this.distance,
    required this.amount,
    required this.status,
    required this.cylinderWeight,
    required this.quantity,
    required this.note,
    required this.earning,
    required this.paymentMode,
    required this.paymentStatus,
    required this.customerType,
    this.cylinderCode,
    this.latitude,
    this.longitude,
    this.createdAt,
    this.updatedAt,
    this.deliveryAt,
  });

  /// Database UUID used by every backend mutation endpoint.
  final String apiId;

  /// Human-readable booking number displayed in the UI.
  final String id;
  final String customer;
  final String phone;
  final String address;
  final String landmark;
  final String time;
  final String distance;
  final int amount;
  final DeliveryStatus status;
  final String cylinderWeight;
  final int quantity;
  final String note;
  final int earning;
  final String paymentMode;
  final String paymentStatus;
  final String customerType;
  final String? cylinderCode;
  final double? latitude;
  final double? longitude;
  final DateTime? createdAt;
  final DateTime? updatedAt;
  final DateTime? deliveryAt;

  bool get isFinished => status == DeliveryStatus.completed || status == DeliveryStatus.cancelled;

  DateTime? get activityDate => deliveryAt ?? updatedAt ?? createdAt;

  factory DeliveryOrder.fromJson(Map<String, dynamic> json) {
    final rawStatus = (json['status'] ?? '').toString().toUpperCase();
    final rawStage = (json['refillStage'] ?? '').toString().toUpperCase();
    final statusSource = rawStage.contains('VERIFIED') || rawStage.contains('REACHED')
        ? rawStage
        : rawStatus;
    DeliveryStatus parsedStatus = DeliveryStatus.upcoming;
    if (statusSource.contains('CYLINDER') && statusSource.contains('VERIF')) {
      parsedStatus = DeliveryStatus.cylinderVerified;
    } else if (statusSource.contains('CUSTOMER') && statusSource.contains('VERIF')) {
      parsedStatus = DeliveryStatus.customerVerified;
    } else if (statusSource.contains('REACH')) {
      parsedStatus = DeliveryStatus.reached;
    } else if (statusSource.contains('ACCEPT')) {
      parsedStatus = DeliveryStatus.confirmed;
    } else if (statusSource.contains('CONFIRM')) {
      parsedStatus = DeliveryStatus.confirmed;
    } else if (statusSource.contains('DISPATCH') || statusSource.contains('OUT_FOR_DELIVERY')) {
      parsedStatus = DeliveryStatus.outForDelivery;
    } else if (statusSource.contains('COMPLET') || statusSource.contains('DELIVER')) {
      parsedStatus = DeliveryStatus.completed;
    } else if (statusSource.contains('CANCEL')) {
      parsedStatus = DeliveryStatus.cancelled;
    } else if (statusSource.contains('ASSIGN')) {
      parsedStatus = DeliveryStatus.assigned;
    }

    final rawBookingNum = _text(json['bookingNumber'], fallback: _text(json['id']));
    final apiId = _text(json['id'], fallback: rawBookingNum);
    final address = _firstText([
      json['deliveryAddress'],
      json['address'],
      json['addressLine1'],
    ]);
    final city = _firstText([json['deliveryCity'], json['city']]);
    final fullAddress = (city.isNotEmpty &&
            !address.toLowerCase().contains(city.toLowerCase()))
        ? (address.isNotEmpty ? '$address, $city' : city)
        : (address.isNotEmpty ? address : city);

    return DeliveryOrder(
      apiId: apiId,
      id: rawBookingNum,
      customer: _firstText([json['customerName'], json['customer']]),
      phone: _firstText([json['mobileNumber'], json['customerPhone'], json['phone']]),
      address: fullAddress,
      landmark: _text(json['landmark']),
      time: _firstText([json['deliveryTimeSlot'], json['deliveryDate'], json['bookingDate']]),
      distance: _distance(json),
      amount: _number(json['amount'] ?? json['refillPrice']),
      status: parsedStatus,
      cylinderWeight: _text(json['cylinderSize']),
      quantity: _number(json['quantity']),
      note: _text(json['deliveryRemarks']),
      earning: _number(
        json['driverEarning'] ??
            json['deliveryEarning'] ??
            json['partnerEarning'] ??
            json['commissionAmount'] ??
            json['deliveryCharges'] ??
            0,
      ),
      paymentMode: _text(json['paymentMode']),
      paymentStatus: _text(json['paymentStatus']),
      customerType: _text(json['customerType']),
      cylinderCode: _nullableText(json['cylinderCode'] ?? json['cylinderId']),
      latitude: _double(json['deliveryLatitude'] ?? json['latitude'] ?? json['lat']),
      longitude: _double(json['deliveryLongitude'] ?? json['longitude'] ?? json['lng']),
      createdAt: _date(json['createdAt'] ?? json['bookingDate']),
      updatedAt: _date(json['updatedAt']),
      deliveryAt: _date(json['deliveredAt'] ?? json['deliveryDate']),
    );
  }

  DeliveryOrder copyWith({DeliveryStatus? status, String? cylinderCode}) => DeliveryOrder(
        apiId: apiId,
        id: id,
        customer: customer,
        phone: phone,
        address: address,
        landmark: landmark,
        time: time,
        distance: distance,
        amount: amount,
        status: status ?? this.status,
        cylinderWeight: cylinderWeight,
        quantity: quantity,
        note: note,
        earning: earning,
        paymentMode: paymentMode,
        paymentStatus: paymentStatus,
        customerType: customerType,
        cylinderCode: cylinderCode ?? this.cylinderCode,
        latitude: latitude,
        longitude: longitude,
        createdAt: createdAt,
        updatedAt: updatedAt,
        deliveryAt: deliveryAt,
      );

  static String _text(dynamic value, {String fallback = ''}) {
    final text = value?.toString().trim() ?? '';
    return text.isEmpty || text.toLowerCase() == 'null' ? fallback : text;
  }

  static String? _nullableText(dynamic value) {
    final text = _text(value);
    return text.isEmpty ? null : text;
  }

  static String _firstText(List<dynamic> values) {
    for (final value in values) {
      final text = _text(value);
      if (text.isNotEmpty) return text;
    }
    return '';
  }

  static int _number(dynamic value) {
    if (value is num) return value.round();
    return double.tryParse(value?.toString() ?? '')?.round() ?? 0;
  }

  static double? _double(dynamic value) {
    if (value is num) return value.toDouble();
    return double.tryParse(value?.toString() ?? '');
  }

  static DateTime? _date(dynamic value) {
    final text = _text(value);
    if (text.isEmpty) return null;
    final iso = DateTime.tryParse(text);
    if (iso != null) return iso;
    final match = RegExp(r'^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$')
        .firstMatch(text);
    if (match == null) return null;
    return DateTime(
      int.parse(match.group(3)!),
      int.parse(match.group(2)!),
      int.parse(match.group(1)!),
    );
  }

  static String _distance(Map<String, dynamic> json) {
    final raw = json['distance'] ?? json['distanceKm'];
    if (raw == null) return '';
    if (raw is num) return '${raw.toStringAsFixed(raw % 1 == 0 ? 0 : 1)} km';
    return _text(raw);
  }
}

extension DeliveryStatusLabel on DeliveryStatus {
  String get label => switch (this) {
        DeliveryStatus.assigned => 'Assigned',
        DeliveryStatus.upcoming => 'Upcoming',
        DeliveryStatus.confirmed => 'Confirmed',
        DeliveryStatus.outForDelivery => 'Out for Delivery',
        DeliveryStatus.reached => 'Reached',
        DeliveryStatus.customerVerified => 'Customer Verified',
        DeliveryStatus.cylinderVerified => 'Cylinder Verified',
        DeliveryStatus.completed => 'Completed',
        DeliveryStatus.cancelled => 'Cancelled',
      };

  String get backendValue => switch (this) {
        DeliveryStatus.assigned => 'ASSIGNED',
        DeliveryStatus.upcoming => 'PENDING',
        DeliveryStatus.confirmed => 'ACCEPTED',
        DeliveryStatus.outForDelivery => 'OUT_FOR_DELIVERY',
        DeliveryStatus.reached => 'REACHED_CUSTOMER',
        DeliveryStatus.customerVerified => 'CUSTOMER_VERIFIED',
        DeliveryStatus.cylinderVerified => 'CYLINDER_VERIFIED',
        DeliveryStatus.completed => 'DELIVERED',
        DeliveryStatus.cancelled => 'CANCELLED',
      };
}
