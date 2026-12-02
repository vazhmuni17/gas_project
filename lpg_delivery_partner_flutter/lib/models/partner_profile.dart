class PartnerProfile {
  const PartnerProfile({
    required this.id,
    required this.name,
    required this.mobile,
    required this.email,
    required this.role,
    required this.city,
    required this.address,
    required this.applicationNumber,
    required this.status,
    required this.vehicleNumber,
    required this.licenseNumber,
    required this.rating,
    required this.avatarUrl,
  });

  final String id;
  final String name;
  final String mobile;
  final String email;
  final String role;
  final String city;
  final String address;
  final String applicationNumber;
  final String status;
  final String vehicleNumber;
  final String licenseNumber;
  final double? rating;
  final String avatarUrl;

  String get displayName => name.trim().isEmpty ? 'Delivery Partner' : name.trim();

  factory PartnerProfile.fromJson(Map<String, dynamic> json) {
    String text(dynamic value) {
      final result = value?.toString().trim() ?? '';
      return result.toLowerCase() == 'null' ? '' : result;
    }

    double? decimal(dynamic value) {
      if (value is num) return value.toDouble();
      return double.tryParse(value?.toString() ?? '');
    }

    return PartnerProfile(
      id: text(json['driverId'] ?? json['partnerId'] ?? json['userId'] ?? json['id']),
      name: text(json['fullName'] ?? json['name'] ?? json['username']),
      mobile: text(json['mobileNumber'] ?? json['mobile'] ?? json['phone']),
      email: text(json['email']),
      role: text(json['role'] ?? json['designation']),
      city: text(json['city']),
      address: text(json['address'] ?? json['businessDetails']),
      applicationNumber: text(json['applicationNumber']),
      status: text(json['status']),
      vehicleNumber: text(json['vehicleNumber'] ?? json['vehicleRegistrationNumber'] ?? json['activeVehicleId']),
      licenseNumber: text(json['licenseNumber'] ?? json['drivingLicenseNumber']),
      rating: decimal(json['rating']),
      avatarUrl: text(json['avatar'] ?? json['profileImageUrl'] ?? json['photoUrl'] ?? json['avatarUrl']),
    );
  }

  PartnerProfile merge(PartnerProfile other) => PartnerProfile(
        id: other.id.isNotEmpty ? other.id : id,
        name: other.name.isNotEmpty ? other.name : name,
        mobile: other.mobile.isNotEmpty ? other.mobile : mobile,
        email: other.email.isNotEmpty ? other.email : email,
        role: other.role.isNotEmpty ? other.role : role,
        city: other.city.isNotEmpty ? other.city : city,
        address: other.address.isNotEmpty ? other.address : address,
        applicationNumber: other.applicationNumber.isNotEmpty
            ? other.applicationNumber
            : applicationNumber,
        status: other.status.isNotEmpty ? other.status : status,
        vehicleNumber: other.vehicleNumber.isNotEmpty ? other.vehicleNumber : vehicleNumber,
        licenseNumber: other.licenseNumber.isNotEmpty ? other.licenseNumber : licenseNumber,
        rating: other.rating ?? rating,
        avatarUrl: other.avatarUrl.isNotEmpty ? other.avatarUrl : avatarUrl,
      );

  PartnerProfile copyWith({
    String? id,
    String? name,
    String? mobile,
    String? email,
    String? role,
    String? city,
    String? address,
    String? applicationNumber,
    String? status,
    String? vehicleNumber,
    String? licenseNumber,
    double? rating,
    String? avatarUrl,
  }) =>
      PartnerProfile(
        id: id ?? this.id,
        name: name ?? this.name,
        mobile: mobile ?? this.mobile,
        email: email ?? this.email,
        role: role ?? this.role,
        city: city ?? this.city,
        address: address ?? this.address,
        applicationNumber: applicationNumber ?? this.applicationNumber,
        status: status ?? this.status,
        vehicleNumber: vehicleNumber ?? this.vehicleNumber,
        licenseNumber: licenseNumber ?? this.licenseNumber,
        rating: rating ?? this.rating,
        avatarUrl: avatarUrl ?? this.avatarUrl,
      );
}
