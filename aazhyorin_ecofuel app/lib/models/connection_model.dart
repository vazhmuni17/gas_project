class ConnectionModel {
  final String id;
  final String type; // 'domestic', 'commercial'
  final String status; // 'pending', 'approved', 'rejected'
  final String applicantName;
  final String mobile;
  final String address;
  final DateTime appliedDate;
  final DateTime? approvedDate;

  const ConnectionModel({
    required this.id,
    required this.type,
    required this.status,
    required this.applicantName,
    required this.mobile,
    required this.address,
    required this.appliedDate,
    this.approvedDate,
  });

  factory ConnectionModel.fromJson(Map<String, dynamic> json) =>
      ConnectionModel(
        id: json['id'] ?? '',
        type: json['type'] ?? '',
        status: json['status'] ?? 'pending',
        applicantName: json['applicantName'] ?? '',
        mobile: json['mobile'] ?? '',
        address: json['address'] ?? '',
        appliedDate: DateTime.parse(json['appliedDate']),
        approvedDate: json['approvedDate'] != null
            ? DateTime.parse(json['approvedDate'])
            : null,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'type': type,
        'status': status,
        'applicantName': applicantName,
        'mobile': mobile,
        'address': address,
        'appliedDate': appliedDate.toIso8601String(),
        'approvedDate': approvedDate?.toIso8601String(),
      };
}
