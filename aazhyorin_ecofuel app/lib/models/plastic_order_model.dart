class PlasticOrderModel {
  final String id;
  final String plasticType;
  final double weight;
  final double incentive;
  final DateTime pickupDate;
  final String status; // 'scheduled', 'completed', 'cancelled'

  const PlasticOrderModel({
    required this.id,
    required this.plasticType,
    required this.weight,
    required this.incentive,
    required this.pickupDate,
    required this.status,
  });

  factory PlasticOrderModel.fromJson(Map<String, dynamic> json) {
    final rawId = json['id']?.toString() ?? json['pickupNumber']?.toString() ?? json['pickupId']?.toString() ?? 'PP-UNKNOWN';
    String displayId = rawId;
    if (rawId.length > 18 && rawId.contains('-')) {
      displayId = 'PP-${rawId.replaceAll('PP-', '').split('-').first.toUpperCase()}';
    }

    final rawType = (json['plasticType'] ?? json['typeOfWaste'] ?? json['wasteCategory'] ?? 'PET Bottles').toString();
    
    // Parse numeric weight (estimatedWeight or actualWeight or weight)
    double weightVal = 5.0;
    if (json['estimatedWeight'] is num && (json['estimatedWeight'] as num) > 0) {
      weightVal = (json['estimatedWeight'] as num).toDouble();
    } else if (json['actualWeight'] is num && (json['actualWeight'] as num) > 0) {
      weightVal = (json['actualWeight'] as num).toDouble();
    } else if (json['weight'] is num && (json['weight'] as num) > 0) {
      weightVal = (json['weight'] as num).toDouble();
    }

    // Parse plastic incentive value
    double incentiveVal = weightVal * 12.0; // Default ₹12 per kg
    if (json['plasticValue'] is num && (json['plasticValue'] as num) > 0) {
      incentiveVal = (json['plasticValue'] as num).toDouble();
    } else if (json['bonusIncentive'] is num && (json['bonusIncentive'] as num) > 0) {
      incentiveVal = (json['bonusIncentive'] as num).toDouble();
    } else if (json['totalCost'] is num && (json['totalCost'] as num) > 0) {
      incentiveVal = (json['totalCost'] as num).toDouble();
    }

    final rawStatus = (json['status'] ?? 'scheduled').toString().toLowerCase();
    String stdStatus = 'scheduled';
    if (rawStatus.contains('complete') || rawStatus == 'done') {
      stdStatus = 'completed';
    } else if (rawStatus.contains('cancel') || rawStatus == 'rejected') {
      stdStatus = 'cancelled';
    } else {
      stdStatus = 'scheduled';
    }

    DateTime dateVal = DateTime.now();
    final dateStr = (json['scheduledDate'] ?? json['pickupDate'] ?? json['createdAt'] ?? json['date'])?.toString();
    if (dateStr != null && dateStr.isNotEmpty) {
      try {
        dateVal = DateTime.parse(dateStr);
      } catch (_) {}
    }

    return PlasticOrderModel(
      id: displayId,
      plasticType: rawType,
      weight: weightVal,
      incentive: incentiveVal,
      pickupDate: dateVal,
      status: stdStatus,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'plasticType': plasticType,
        'weight': weight,
        'incentive': incentive,
        'pickupDate': pickupDate.toIso8601String(),
        'status': status,
      };

  static List<PlasticOrderModel> get demoList => [];
}
