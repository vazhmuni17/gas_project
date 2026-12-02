import 'package:flutter/material.dart';
import '../services/api_service.dart';

class PickupProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();
  bool _isLoading = false;

  bool get isLoading => _isLoading;

  Future<bool> createPickupRequest({
    required String customerId,
    required String customerName,
    required String mobileNumber,
    required String email,
    required String address,
    required String city,
    required String pincode,
    required String typeOfWaste,
    required String approxWeight,
    required String preferredDate,
    required String preferredTime,
  }) async {
    _isLoading = true;
    notifyListeners();
    
    // 1. Convert approxWeight string into numeric weight (in Kg)
    double weightDouble = 5.0;
    if (approxWeight.contains('0 - 5')) {
      weightDouble = 5.0;
    } else if (approxWeight.contains('5 - 10')) {
      weightDouble = 7.5;
    } else if (approxWeight.contains('10 - 20')) {
      weightDouble = 15.0;
    } else if (approxWeight.contains('20')) {
      weightDouble = 25.0;
    } else {
      final parsed = double.tryParse(approxWeight.replaceAll(RegExp(r'[^0-9.]'), ''));
      if (parsed != null && parsed > 0) {
        weightDouble = parsed;
      }
    }

    // 2. Map wasteCategory Enum for Spring Boot Backend
    String wasteCategoryEnum = 'PET_BOTTLES';
    final lowerType = typeOfWaste.toLowerCase();
    if (lowerType.contains('pet') || lowerType.contains('bottle')) {
      wasteCategoryEnum = 'PET_BOTTLES';
    } else if (lowerType.contains('container') || lowerType.contains('hdpe')) {
      wasteCategoryEnum = 'HDPE';
    } else if (lowerType.contains('pouch') || lowerType.contains('milk')) {
      wasteCategoryEnum = 'LDPE';
    } else {
      wasteCategoryEnum = 'MIXED_PLASTICS';
    }

    // 3. Calculate estimated incentive amount (e.g. ₹12 per kg)
    const double pricePerKg = 12.0;
    final double estimatedIncentive = weightDouble * pricePerKg;

    try {
      final response = await _apiService.createPickup({
        'customerId': customerId,
        'customerName': customerName,
        'mobileNumber': mobileNumber,
        'email': email,
        'address': '$address, $city - $pincode',
        'city': city,
        'pincode': pincode,
        'wasteCategory': wasteCategoryEnum,
        'plasticType': typeOfWaste,
        'typeOfWaste': typeOfWaste,
        'estimatedWeight': weightDouble,
        'weight': weightDouble,
        'approxWeight': approxWeight,
        'pricePerKg': pricePerKg,
        'plasticValue': estimatedIncentive,
        'totalCost': estimatedIncentive,
        'bonusIncentive': estimatedIncentive,
        'scheduledDate': preferredDate,
        'preferredDate': preferredDate,
        'scheduledSlot': preferredTime,
        'preferredTime': preferredTime,
        'status': 'PENDING',
        'createdAt': DateTime.now().toIso8601String(),
      });
      
      _isLoading = false;
      notifyListeners();
      return response.statusCode == 200 || response.statusCode == 201;
    } catch (e) {
      debugPrint('Pickup Request Error: $e');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }
}
