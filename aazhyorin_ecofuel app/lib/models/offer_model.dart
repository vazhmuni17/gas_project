class OfferModel {
  final String id;
  final String title;
  final String description;
  final String code;
  final double discountPercent;
  final DateTime validTill;
  final String? imagePath;

  const OfferModel({
    required this.id,
    required this.title,
    required this.description,
    required this.code,
    required this.discountPercent,
    required this.validTill,
    this.imagePath,
  });

  factory OfferModel.fromJson(Map<String, dynamic> json) {
    DateTime parsedDate;
    try {
      final rawDate = json['validTill'] ?? json['validity'] ?? json['endDate'];
      parsedDate = rawDate != null ? (DateTime.tryParse(rawDate.toString()) ?? DateTime.now().add(const Duration(days: 30))) : DateTime.now().add(const Duration(days: 30));
    } catch (_) {
      parsedDate = DateTime.now().add(const Duration(days: 30));
    }

    double discount = 0.0;
    try {
      final rawDisc = json['discountPercent'] ?? json['discountValue'] ?? json['discount'];
      if (rawDisc is num) {
        discount = rawDisc.toDouble();
      } else if (rawDisc != null) {
        discount = double.tryParse(rawDisc.toString().replaceAll(RegExp(r'[^\d.]'), '')) ?? 0.0;
      }
    } catch (_) {}

    return OfferModel(
      id: json['id']?.toString() ?? '',
      title: json['title']?.toString() ?? json['name']?.toString() ?? 'Special Offer',
      description: json['description']?.toString() ?? json['desc']?.toString() ?? '',
      code: json['code']?.toString() ?? json['couponCode']?.toString() ?? '',
      discountPercent: discount,
      validTill: parsedDate,
      imagePath: json['imagePath']?.toString() ?? json['bannerUrl']?.toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'description': description,
        'code': code,
        'discountPercent': discountPercent,
        'validTill': validTill.toIso8601String(),
        'imagePath': imagePath,
      };
}
