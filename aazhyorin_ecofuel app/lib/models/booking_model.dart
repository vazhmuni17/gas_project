class BookingModel {
  final String id;
  final String cylinderName;
  final String cylinderSize;
  final int quantity;
  final double price;
  final double deliveryCharge;
  final double totalAmount;
  final String status; // 'ongoing', 'delivered', 'cancelled', 'pending', 'approved'
  final String paymentStatus; // 'Paid', 'Pending', 'COD'
  final String paymentMethod; // 'Cash on Delivery', 'UPI', 'CARD'
  final String deliveryAddress;
  final DateTime orderDate;
  final DateTime? deliveryDate;
  final DateTime? expectedDate;
  final String? imagePath;

  const BookingModel({
    required this.id,
    required this.cylinderName,
    required this.cylinderSize,
    required this.quantity,
    required this.price,
    required this.deliveryCharge,
    required this.totalAmount,
    required this.status,
    required this.paymentStatus,
    required this.paymentMethod,
    required this.deliveryAddress,
    required this.orderDate,
    this.deliveryDate,
    this.expectedDate,
    this.imagePath,
  });

  factory BookingModel.fromJson(Map<String, dynamic> json) {
    final rawId = json['bookingId']?.toString() ?? json['id']?.toString() ?? 'BK-UNKNOWN';
    String displayId = rawId;
    if (rawId.length > 18 && rawId.contains('-')) {
      displayId = 'BK-${rawId.replaceAll('BK-', '').split('-').first.toUpperCase()}';
    }

    final rawType = (json['cylinderType'] ?? json['cylinderSize'] ?? '14.2').toString();
    String sizeName = '14.2 KG EcoFuel';
    String sizeCode = '14.2kg';
    double itemPrice = 1499.0;
    String img = 'assets/images/cylinders/14.2kg.png';

    if (rawType.contains('5')) {
      sizeName = '5 KG EcoFuel Light';
      sizeCode = '5kg';
      itemPrice = 599.0;
      img = 'assets/images/cylinders/5kg.png';
    } else if (rawType.contains('19')) {
      sizeName = '19 KG EcoFuel Commercial';
      sizeCode = '19kg';
      itemPrice = 1899.0;
      img = 'assets/images/cylinders/19kg.png';
    }

    final qty = (json['quantity'] is num) ? (json['quantity'] as num).toInt() : 1;
    final total = (json['totalAmount'] is num)
        ? (json['totalAmount'] as num).toDouble()
        : (itemPrice * qty);

    final rawStatus = (json['status'] ?? 'ongoing').toString().toLowerCase();
    String stdStatus = 'ongoing';
    if (rawStatus.contains('deliver') || rawStatus == 'completed') {
      stdStatus = 'delivered';
    } else if (rawStatus.contains('cancel') || rawStatus == 'rejected') {
      stdStatus = 'cancelled';
    } else {
      stdStatus = 'ongoing';
    }

    final payMethodRaw = (json['paymentMethod'] ?? 'Online').toString();
    final payStatusRaw = (json['paymentStatus'] ?? 'Pending').toString();
    String stdPayStatus = 'Pending';
    final upperPay = payStatusRaw.toUpperCase();
    if (upperPay.contains('PAID') || upperPay.contains('COMPLETED') || upperPay.contains('SUCCESS')) {
      stdPayStatus = 'Paid';
    } else if (upperPay.contains('COD') || upperPay.contains('CASH') || payMethodRaw.toUpperCase().contains('CASH')) {
      stdPayStatus = 'COD';
    } else {
      stdPayStatus = 'Pending';
    }

    DateTime parsedDate = DateTime.now();
    final dateStr = (json['createdAt'] ?? json['bookingDate'] ?? json['orderDate'])?.toString();
    if (dateStr != null && dateStr.isNotEmpty) {
      try {
        parsedDate = DateTime.parse(dateStr);
      } catch (_) {}
    }

    return BookingModel(
      id: displayId,
      cylinderName: sizeName,
      cylinderSize: sizeCode,
      quantity: qty,
      price: itemPrice,
      deliveryCharge: 0.0,
      totalAmount: total,
      status: stdStatus,
      paymentStatus: stdPayStatus,
      paymentMethod: payMethodRaw,
      deliveryAddress: json['deliveryAddress']?.toString() ?? json['address']?.toString() ?? 'Default Address',
      orderDate: parsedDate,
      expectedDate: parsedDate.add(const Duration(days: 3)),
      imagePath: img,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'cylinderName': cylinderName,
        'cylinderSize': cylinderSize,
        'quantity': quantity,
        'price': price,
        'deliveryCharge': deliveryCharge,
        'totalAmount': totalAmount,
        'status': status,
        'paymentStatus': paymentStatus,
        'paymentMethod': paymentMethod,
        'deliveryAddress': deliveryAddress,
        'orderDate': orderDate.toIso8601String(),
        'deliveryDate': deliveryDate?.toIso8601String(),
        'expectedDate': expectedDate?.toIso8601String(),
        'imagePath': imagePath,
      };

  static List<BookingModel> get demoList => [];
}
