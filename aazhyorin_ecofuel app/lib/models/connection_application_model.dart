class ConnectionApplicationModel {
  final String id;
  final String connectionType;
  final String applicantName;
  final String status; // 'Pending', 'Approved', 'Submitted', 'Rejected', etc.
  final DateTime applicationDate;
  final String? consumerId;

  const ConnectionApplicationModel({
    required this.id,
    required this.connectionType,
    required this.applicantName,
    required this.status,
    required this.applicationDate,
    this.consumerId,
  });

  factory ConnectionApplicationModel.fromJson(Map<String, dynamic> json) {
    final rawId = json['id']?.toString() ?? json['applicationId']?.toString() ?? 'CONN-UNKNOWN';
    String displayId = rawId;
    if (rawId.length > 18 && rawId.contains('-')) {
      displayId = 'CONN-${rawId.replaceAll('CONN-', '').split('-').first.toUpperCase()}';
    }

    final rawType = (json['connectionType'] ?? json['type'] ?? 'Domestic (14.2 KG)').toString();
    final nameVal = json['name']?.toString() ?? json['applicantName']?.toString() ?? json['customerName'] ?? 'Applicant';

    final rawStatus = (json['status'] ?? json['applicationStatus'] ?? 'Pending').toString();
    String stdStatus = 'Pending';
    final upper = rawStatus.toUpperCase();
    if (upper == 'APPROVED' || upper == 'ACTIVE' || upper == 'COMPLETED') {
      stdStatus = 'Approved';
    } else if (upper == 'REJECTED' || upper == 'CANCELLED') {
      stdStatus = 'Rejected';
    } else if (upper == 'SUBMITTED' || upper == 'UNDER_REVIEW') {
      stdStatus = 'Submitted';
    } else if (rawStatus.isNotEmpty) {
      stdStatus = rawStatus[0].toUpperCase() + rawStatus.substring(1).toLowerCase();
    }

    DateTime dateVal = DateTime.now();
    final dateStr = (json['createdAt'] ?? json['applicationDate'] ?? json['date'])?.toString();
    if (dateStr != null && dateStr.isNotEmpty) {
      try {
        dateVal = DateTime.parse(dateStr);
      } catch (_) {}
    }

    return ConnectionApplicationModel(
      id: displayId,
      connectionType: rawType,
      applicantName: nameVal,
      status: stdStatus,
      applicationDate: dateVal,
      consumerId: json['consumerId']?.toString(),
    );
  }
}
