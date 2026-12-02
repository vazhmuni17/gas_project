class AddressModel {
  final String id;
  final String label; // 'Home', 'Office', 'Other'
  final String fullAddress;
  final String city;
  final String pincode;
  final String? state;
  final String? flatHouse;
  final String? areaStreet;
  final String? contactName;
  final String? phoneNumber;
  final bool isDefault;

  const AddressModel({
    required this.id,
    required this.label,
    required this.fullAddress,
    required this.city,
    required this.pincode,
    this.state,
    this.flatHouse,
    this.areaStreet,
    this.contactName,
    this.phoneNumber,
    this.isDefault = false,
  });

  AddressModel copyWith({
    String? id,
    String? label,
    String? fullAddress,
    String? city,
    String? pincode,
    String? state,
    String? flatHouse,
    String? areaStreet,
    String? contactName,
    String? phoneNumber,
    bool? isDefault,
  }) {
    return AddressModel(
      id: id ?? this.id,
      label: label ?? this.label,
      fullAddress: fullAddress ?? this.fullAddress,
      city: city ?? this.city,
      pincode: pincode ?? this.pincode,
      state: state ?? this.state,
      flatHouse: flatHouse ?? this.flatHouse,
      areaStreet: areaStreet ?? this.areaStreet,
      contactName: contactName ?? this.contactName,
      phoneNumber: phoneNumber ?? this.phoneNumber,
      isDefault: isDefault ?? this.isDefault,
    );
  }

  factory AddressModel.fromJson(Map<String, dynamic> json) => AddressModel(
        id: json['id'] ?? '',
        label: json['label'] ?? 'Home',
        fullAddress: json['fullAddress'] ?? '',
        city: json['city'] ?? '',
        pincode: json['pincode'] ?? '',
        state: json['state'] ?? 'Tamil Nadu',
        flatHouse: json['flatHouse'] ?? '',
        areaStreet: json['areaStreet'] ?? '',
        contactName: json['contactName'] ?? '',
        phoneNumber: json['phoneNumber'] ?? '',
        isDefault: json['isDefault'] ?? false,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'label': label,
        'fullAddress': fullAddress,
        'city': city,
        'pincode': pincode,
        'state': state,
        'flatHouse': flatHouse,
        'areaStreet': areaStreet,
        'contactName': contactName,
        'phoneNumber': phoneNumber,
        'isDefault': isDefault,
      };

  static AddressModel get demo => const AddressModel(
        id: 'addr001',
        label: 'Home',
        flatHouse: 'No. 12',
        areaStreet: 'Green Avenue, Anna Nagar',
        fullAddress: 'No. 12, Green Avenue, Anna Nagar, Chennai - 600040',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600040',
        contactName: 'Vazhmuni M',
        phoneNumber: '+91 98765 43210',
        isDefault: true,
      );
}
