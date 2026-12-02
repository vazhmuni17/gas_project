enum PickupStatus { upcoming, inProgress, completed, cancelled, failed }

extension PickupStatusX on PickupStatus {
  String get label => switch (this) {
        PickupStatus.upcoming => 'Upcoming',
        PickupStatus.inProgress => 'In Progress',
        PickupStatus.completed => 'Completed',
        PickupStatus.cancelled => 'Cancelled',
        PickupStatus.failed => 'Failed',
      };
}

class Pickup {
  const Pickup({
    required this.id,
    required this.customer,
    required this.phone,
    required this.address,
    required this.time,
    required this.date,
    required this.wasteType,
    required this.expectedWeight,
    required this.bags,
    required this.status,
    required this.isBusiness,
    required this.notes,
    required this.instructions,
    required this.priority,
    this.actualWeight,
    this.earnings = 0,
    this.points = 0,
    this.cancelReason,
  });

  final String id;
  final String customer;
  final String phone;
  final String address;
  final String time;
  final DateTime date;
  final String wasteType;
  final String expectedWeight;
  final int bags;
  final PickupStatus status;
  final bool isBusiness;
  final String notes;
  final String instructions;
  final String priority;
  final String? actualWeight;
  final double earnings;
  final int points;
  final String? cancelReason;

  String get displayId {
    if (id.startsWith('AZR-') || id.startsWith('PKP-') || id.startsWith('PP-')) {
      return id;
    }
    if (id.length > 10) {
      return id.substring(0, 8);
    }
    return id;
  }

  Pickup copyWith({
    PickupStatus? status,
    String? wasteType,
    String? actualWeight,
    int? bags,
    double? earnings,
    int? points,
    String? cancelReason,
  }) {
    return Pickup(
      id: id,
      customer: customer,
      phone: phone,
      address: address,
      time: time,
      date: date,
      wasteType: wasteType ?? this.wasteType,
      expectedWeight: expectedWeight,
      bags: bags ?? this.bags,
      status: status ?? this.status,
      isBusiness: isBusiness,
      notes: notes,
      instructions: instructions,
      priority: priority,
      actualWeight: actualWeight ?? this.actualWeight,
      earnings: earnings ?? this.earnings,
      points: points ?? this.points,
      cancelReason: cancelReason ?? this.cancelReason,
    );
  }

  factory Pickup.fromJson(Map<String, dynamic> json) {
    final statusStr = (json['status'] as String? ?? 'PENDING').toUpperCase();
    final PickupStatus parsedStatus;
    switch (statusStr) {
      case 'IN_PROGRESS':
      case 'ACCEPTED':
      case 'EN_ROUTE':
        parsedStatus = PickupStatus.inProgress;
        break;
      case 'COMPLETED':
        parsedStatus = PickupStatus.completed;
        break;
      case 'CANCELLED':
        parsedStatus = PickupStatus.cancelled;
        break;
      case 'FAILED':
        parsedStatus = PickupStatus.failed;
        break;
      case 'PENDING':
      case 'ASSIGNED':
      default:
        parsedStatus = PickupStatus.upcoming;
        break;
    }

    final rawDate = json['scheduledDate'] as String?;
    DateTime parsedDate = DateTime.now();
    if (rawDate != null && rawDate.isNotEmpty) {
      try {
        parsedDate = DateTime.parse(rawDate);
      } catch (_) {}
    }

    final wasteCat = (json['wasteCategory'] as String? ?? 'MIXED_PLASTIC')
        .replaceAll('_', ' ');
    final formattedWasteType = wasteCat
        .split(' ')
        .map((w) => w.isEmpty
            ? ''
            : '${w[0].toUpperCase()}${w.substring(1).toLowerCase()}')
        .join(' ');

    final estWeight = json['estimatedWeight'];
    final estWeightStr = estWeight != null ? '$estWeight kg' : '5 kg';

    final actWeight = json['actualWeight'];
    final actWeightStr = (actWeight != null && (actWeight as num) > 0)
        ? '$actWeight kg'
        : null;

    final customerTypeStr = (json['customerType'] as String? ?? '').toUpperCase();
    final isBusiness = customerTypeStr == 'COMMERCIAL' ||
        customerTypeStr == 'BUSINESS' ||
        customerTypeStr == 'INDUSTRIAL';

    final double earnings = (json['plasticValue'] as num?)?.toDouble() ??
        (json['totalCost'] as num?)?.toDouble() ??
        0.0;

    final int points = (json['rewardPointsEarned'] as num?)?.toInt() ??
        (earnings > 0 ? (earnings / 45).round() : 0);

    return Pickup(
      id: (json['id'] as String?) ?? (json['pickupNumber'] as String?) ?? '',
      customer: (json['customerName'] as String?) ?? 'Customer',
      phone: (json['mobileNumber'] as String?) ?? '',
      address: (json['address'] as String?) ??
          '${json['doorNo'] ?? ''} ${json['street'] ?? ''} ${json['city'] ?? ''}'.trim(),
      time: (json['scheduledSlot'] as String?) ?? '10:00 AM',
      date: parsedDate,
      wasteType: formattedWasteType,
      expectedWeight: estWeightStr,
      bags: (json['numberOfBags'] as num?)?.toInt() ?? 1,
      status: parsedStatus,
      isBusiness: isBusiness,
      notes: (json['plasticCondition'] as String?) ??
          (json['notes'] as String?) ??
          'Handle with care.',
      instructions: (json['instructions'] as String?) ?? 'None',
      priority: (json['priority'] as String?) ?? 'Medium',
      actualWeight: actWeightStr,
      earnings: earnings,
      points: points,
      cancelReason: json['cancelReason'] as String?,
    );
  }

  Map<String, dynamic> toApiJson() {
    String formattedCategory = wasteType.toUpperCase().replaceAll(' ', '_');
    if (!formattedCategory.contains('PLASTIC') && !formattedCategory.contains('BOTTLES')) {
      formattedCategory = 'MIXED_PLASTIC';
    }

    final double parsedWeight =
        double.tryParse(expectedWeight.replaceAll(RegExp(r'[^0-9.]'), '')) ?? 5.0;

    return {
      'customerName': customer,
      'mobileNumber': phone,
      'address': address,
      'wasteCategory': formattedCategory,
      'estimatedWeight': parsedWeight,
      'numberOfBags': bags,
      'customerType': isBusiness ? 'COMMERCIAL' : 'DOMESTIC',
      'scheduledDate': '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}',
      'scheduledSlot': time,
      'plasticCondition': notes,
    };
  }
}

class PickupDraft {
  PickupDraft({
    required this.pickup,
    this.wasteType = 'Mixed Plastic',
    this.weightRange = '5 - 10 kg',
    this.exactWeight = '',
    this.quantity = 2,
    this.notes = '',
    this.wastePhoto = false,
    this.weightPhoto = false,
    this.locationPhoto = false,
    this.additionalPhotos = 0,
  });

  final Pickup pickup;
  String wasteType;
  String weightRange;
  String exactWeight;
  int quantity;
  String notes;
  bool wastePhoto;
  bool weightPhoto;
  bool locationPhoto;
  int additionalPhotos;

  String get resolvedWeight =>
      exactWeight.trim().isEmpty ? weightRange : '${exactWeight.trim()} kg';

  double get estimatedEarnings {
    final raw = double.tryParse(exactWeight.trim());
    final weight = raw ?? switch (weightRange) {
      '< 2 kg' => 1.5,
      '2 - 5 kg' => 4,
      '5 - 10 kg' => 8,
      '10 - 20 kg' => 15,
      '> 20 kg' => 22,
      _ => 5,
    };
    return 250 + (weight * 25);
  }

  int get estimatedPoints => (estimatedEarnings / 45).round();
}
