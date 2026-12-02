class NotificationModel {
  final String id;
  final String title;
  final String message;
  final String category; // 'ORDER', 'WALLET', 'OFFER', 'CONNECTION', 'ALERT'
  final DateTime timestamp;
  final bool read;
  final String? actionUrl;

  const NotificationModel({
    required this.id,
    required this.title,
    required this.message,
    required this.category,
    required this.timestamp,
    this.read = false,
    this.actionUrl,
  });

  NotificationModel copyWith({
    String? id,
    String? title,
    String? message,
    String? category,
    DateTime? timestamp,
    bool? read,
    String? actionUrl,
  }) {
    return NotificationModel(
      id: id ?? this.id,
      title: title ?? this.title,
      message: message ?? this.message,
      category: category ?? this.category,
      timestamp: timestamp ?? this.timestamp,
      read: read ?? this.read,
      actionUrl: actionUrl ?? this.actionUrl,
    );
  }

  factory NotificationModel.fromJson(Map<String, dynamic> json) {
    DateTime parsedTime;
    try {
      final rawTime = json['timestamp']?.toString();
      parsedTime = rawTime != null ? DateTime.parse(rawTime) : DateTime.now();
    } catch (_) {
      parsedTime = DateTime.now();
    }

    return NotificationModel(
      id: json['id']?.toString() ?? 'NOTIF-${DateTime.now().millisecondsSinceEpoch}',
      title: json['title']?.toString() ?? 'Notification',
      message: json['message']?.toString() ?? '',
      category: (json['category']?.toString() ?? 'GENERAL').toUpperCase(),
      timestamp: parsedTime,
      read: json['read'] == true,
      actionUrl: json['actionUrl']?.toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'message': message,
        'category': category,
        'timestamp': timestamp.toIso8601String(),
        'read': read,
        if (actionUrl != null) 'actionUrl': actionUrl,
      };

  static List<NotificationModel> get demoList => [
        NotificationModel(
          id: 'NOTIF-001',
          title: 'Welcome to Aazhyorin EcoFuel! 🌱',
          message: 'Clean and green energy delivered right to your home. Explore refilling and scrap collection.',
          category: 'ALERT',
          timestamp: DateTime.now().subtract(const Duration(minutes: 15)),
          read: false,
        ),
        NotificationModel(
          id: 'NOTIF-002',
          title: 'Special Refill Offer: Flat ₹50 OFF 💥',
          message: 'Use coupon ECO50 on your next 14.2 KG or 19 KG cylinder refill booking.',
          category: 'OFFER',
          timestamp: DateTime.now().subtract(const Duration(hours: 2)),
          read: false,
        ),
        NotificationModel(
          id: 'NOTIF-003',
          title: 'Plastic Collection Pickup Available ♻️',
          message: 'Hand over domestic segregated plastic and earn wallet credits towards LPG refills.',
          category: 'WALLET',
          timestamp: DateTime.now().subtract(const Duration(hours: 5)),
          read: true,
        ),
      ];
}
