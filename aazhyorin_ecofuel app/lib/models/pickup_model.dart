class PickupModel {
  final String id;
  final String address;
  final DateTime preferredDate;
  final String preferredTime;
  final String plasticType;
  final double estimatedWeight;
  final String status; // 'scheduled', 'completed', 'cancelled'

  const PickupModel({
    required this.id,
    required this.address,
    required this.preferredDate,
    required this.preferredTime,
    required this.plasticType,
    required this.estimatedWeight,
    required this.status,
  });

  factory PickupModel.fromJson(Map<String, dynamic> json) => PickupModel(
        id: json['id'] ?? '',
        address: json['address'] ?? '',
        preferredDate: DateTime.parse(json['preferredDate']),
        preferredTime: json['preferredTime'] ?? '',
        plasticType: json['plasticType'] ?? '',
        estimatedWeight: (json['estimatedWeight'] ?? 0).toDouble(),
        status: json['status'] ?? 'scheduled',
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'address': address,
        'preferredDate': preferredDate.toIso8601String(),
        'preferredTime': preferredTime,
        'plasticType': plasticType,
        'estimatedWeight': estimatedWeight,
        'status': status,
      };
}
