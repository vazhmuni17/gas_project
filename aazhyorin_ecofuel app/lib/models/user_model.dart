class UserModel {
  final String id;
  final String name;
  final String mobile;
  final String email;
  final String? profileImage;
  final String? consumerId;

  const UserModel({
    required this.id,
    required this.name,
    required this.mobile,
    required this.email,
    this.profileImage,
    this.consumerId,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) => UserModel(
        id: json['id']?.toString() ?? json['userId']?.toString() ?? '',
        name: json['name']?.toString() ?? '',
        mobile: json['mobile']?.toString() ?? json['username']?.toString() ?? '',
        email: json['email']?.toString() ?? '',
        profileImage: json['profileImage']?.toString() ?? json['avatar']?.toString(),
        consumerId: json['consumerId']?.toString(),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'mobile': mobile,
        'email': email,
        'profileImage': profileImage,
        'consumerId': consumerId,
      };

  UserModel copyWith({
    String? id,
    String? name,
    String? mobile,
    String? email,
    String? profileImage,
    bool clearProfileImage = false,
    String? consumerId,
  }) =>
      UserModel(
        id: id ?? this.id,
        name: name ?? this.name,
        mobile: mobile ?? this.mobile,
        email: email ?? this.email,
        profileImage: clearProfileImage ? null : (profileImage ?? this.profileImage),
        consumerId: consumerId ?? this.consumerId,
      );

  // Demo
  static UserModel get demo => const UserModel(
        id: 'u001',
        name: 'Arjun Kumar',
        mobile: '+91 98765 43210',
        email: 'arjunkumar@gmail.com',
        consumerId: 'CON-2024-001',
      );
}
