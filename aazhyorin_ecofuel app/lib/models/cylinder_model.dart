import '../core/network/api_client.dart';

class CylinderModel {
  final String id;
  final String name;
  final String size; // '5kg', '14.2kg', '19kg'
  final double price;
  final double deliveryCharge;
  final String description;
  final List<String> features;
  final String imagePath;

  const CylinderModel({
    required this.id,
    required this.name,
    required this.size,
    required this.price,
    required this.deliveryCharge,
    required this.description,
    required this.features,
    required this.imagePath,
  });

  double get totalPrice => price + deliveryCharge;

  factory CylinderModel.fromJson(Map<String, dynamic> json) {
    List<String> featList = [];
    if (json['features'] is List) {
      featList = List<String>.from(json['features']);
    } else if (json['features'] is String && (json['features'] as String).isNotEmpty) {
      featList = (json['features'] as String).split(',').map((e) => e.trim()).toList();
    }

    final sizeStr = (json['size'] ?? json['name'] ?? '').toString().toLowerCase();
    String defaultImg = 'assets/images/cylinders/14.2kg.png';
    if (sizeStr.contains('5')) {
      defaultImg = 'assets/images/cylinders/5kg.png';
    } else if (sizeStr.contains('19')) {
      defaultImg = 'assets/images/cylinders/19kg.png';
    }

    String rawPath = (json['imagePath'] ?? json['imageUrl'] ?? '').toString().trim();
    String finalPath = defaultImg;

    if (rawPath.isNotEmpty) {
      // Rewrite localhost host to match active ApiClient host for mobile devices
      final baseApi = ApiClient.baseUrl;
      final hostRoot = baseApi.replaceAll(RegExp(r'/api/v1/?$'), '');

      if (rawPath.contains('localhost:8082')) {
        rawPath = rawPath.replaceAll('http://localhost:8082', hostRoot).replaceAll('https://localhost:8082', hostRoot);
      } else if (rawPath.contains('127.0.0.1:8082')) {
        rawPath = rawPath.replaceAll('http://127.0.0.1:8082', hostRoot).replaceAll('https://127.0.0.1:8082', hostRoot);
      } else if (rawPath.startsWith('/')) {
        rawPath = '$hostRoot$rawPath';
      }

      if (rawPath.startsWith('http') || rawPath.startsWith('data:image') || rawPath.startsWith('assets/')) {
        finalPath = rawPath;
      } else if (rawPath.contains('5kg') || rawPath.contains('cylinder_5kg')) {
        finalPath = 'assets/images/cylinders/5kg.png';
      } else if (rawPath.contains('14') || rawPath.contains('cylinder_14kg')) {
        finalPath = 'assets/images/cylinders/14.2kg.png';
      } else if (rawPath.contains('19') || rawPath.contains('cylinder_19kg')) {
        finalPath = 'assets/images/cylinders/19kg.png';
      } else {
        finalPath = rawPath;
      }
    }

    return CylinderModel(
      id: json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      size: sizeStr.isEmpty ? '14.2kg' : sizeStr,
      price: (json['price'] as num?)?.toDouble() ?? 1499.0,
      deliveryCharge: (json['deliveryCharge'] as num?)?.toDouble() ?? 40.0,
      description: json['description']?.toString() ?? '',
      features: featList.isNotEmpty ? featList : ['High efficiency bio-CNG fuel'],
      imagePath: finalPath,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'size': size,
        'price': price,
        'deliveryCharge': deliveryCharge,
        'description': description,
        'features': features,
        'imagePath': imagePath,
      };

  static List<CylinderModel> get demoList => [
        const CylinderModel(
          id: 'cyl001',
          name: '5 KG EcoFuel',
          size: '5kg',
          price: 599,
          deliveryCharge: 40,
          description: 'Perfect for small families',
          features: [
            'Perfect for small families',
            'Ideal for 1–2 persons',
            'Compact & easy to use',
          ],
          imagePath: 'assets/images/cylinders/5kg.png',
        ),
        const CylinderModel(
          id: 'cyl002',
          name: '14.2 KG EcoFuel',
          size: '14.2kg',
          price: 1499,
          deliveryCharge: 40,
          description: 'Perfect for medium families',
          features: [
            'Perfect for medium families',
            'Ideal for 2–4 members',
            'Longer cooking hours',
          ],
          imagePath: 'assets/images/cylinders/14.2kg.png',
        ),
        const CylinderModel(
          id: 'cyl003',
          name: '19 KG EcoFuel',
          size: '19kg',
          price: 1899,
          deliveryCharge: 40,
          description: 'Best for businesses & kitchens',
          features: [
            'Best for businesses & kitchens',
            'Hotels & restaurants',
            'High energy efficiency',
          ],
          imagePath: 'assets/images/cylinders/19kg.png',
        ),
      ];
}
