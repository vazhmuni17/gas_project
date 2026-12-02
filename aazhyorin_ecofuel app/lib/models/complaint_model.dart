class ComplaintModel {
  final String id;
  final String subject;
  final String description;
  final String status; // 'open', 'in_progress', 'resolved', 'closed'
  final DateTime createdAt;
  final DateTime? resolvedAt;
  final String category;

  const ComplaintModel({
    required this.id,
    required this.subject,
    required this.description,
    required this.status,
    required this.createdAt,
    this.resolvedAt,
    required this.category,
  });

  factory ComplaintModel.fromJson(Map<String, dynamic> json) => ComplaintModel(
        id: json['id'] ?? '',
        subject: json['subject'] ?? '',
        description: json['description'] ?? '',
        status: json['status'] ?? 'open',
        createdAt: DateTime.parse(json['createdAt']),
        resolvedAt: json['resolvedAt'] != null
            ? DateTime.parse(json['resolvedAt'])
            : null,
        category: json['category'] ?? '',
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'subject': subject,
        'description': description,
        'status': status,
        'createdAt': createdAt.toIso8601String(),
        'resolvedAt': resolvedAt?.toIso8601String(),
        'category': category,
      };
}
