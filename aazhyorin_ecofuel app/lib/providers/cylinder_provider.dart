import 'package:flutter/material.dart';
import '../models/cylinder_model.dart';
import '../services/api_service.dart';

class CylinderProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();
  List<CylinderModel> _cylinders = List.from(CylinderModel.demoList);
  CylinderModel? _selectedCylinder;
  int _selectedTabIndex = 0; // 0=All, 1=5KG, 2=14.2KG, 3=19KG
  int _quantity = 1;
  bool _isLoading = false;

  CylinderProvider() {
    _cylinders = List.from(CylinderModel.demoList);
    _selectedCylinder = _cylinders.length > 1 ? _cylinders[1] : _cylinders.first;
    fetchCylindersFromApi();
  }

  List<CylinderModel> get cylinders => _cylinders;
  CylinderModel? get selectedCylinder => _selectedCylinder;
  int get selectedTabIndex => _selectedTabIndex;
  int get quantity => _quantity;
  bool get isLoading => _isLoading;

  Future<void> fetchCylindersFromApi() async {
    try {
      final response = await _apiService.getCylinders();
      dynamic raw = response.data;

      // Backend wraps in ApiResponse: { success, message, data: [...] }
      List<dynamic> list = [];
      if (raw is List) {
        list = raw;
      } else if (raw is Map) {
        final d = raw['data'] ?? raw['content'] ?? raw['cylinders'];
        if (d is List) list = d;
      }

      if (list.isNotEmpty) {
        final apiList = list
            .map((item) => CylinderModel.fromJson(Map<String, dynamic>.from(item as Map)))
            .toList();
        if (apiList.isNotEmpty) {
          _cylinders = apiList;
          if (_selectedCylinder != null) {
            final match = _cylinders.firstWhere(
              (c) => c.id == _selectedCylinder!.id ||
                     c.size.toLowerCase() == _selectedCylinder!.size.toLowerCase() ||
                     c.name.toLowerCase() == _selectedCylinder!.name.toLowerCase(),
              orElse: () => _cylinders.length > 1 ? _cylinders[1] : _cylinders.first,
            );
            _selectedCylinder = match;
          } else {
            _selectedCylinder =
                _cylinders.length > 1 ? _cylinders[1] : _cylinders.first;
          }
          notifyListeners();
        }
      }
    } catch (e) {
      debugPrint('[CylinderProvider] fetchCylindersFromApi error: $e');
      // Keep existing demoList data on error
    }
  }

  void init() {
    if (_cylinders.isEmpty) {
      _cylinders = List.from(CylinderModel.demoList);
    }
    if (_cylinders.isNotEmpty && _selectedCylinder == null) {
      _selectedCylinder = _cylinders.length > 1 ? _cylinders[1] : _cylinders.first;
    }
    notifyListeners();
    fetchCylindersFromApi();
  }

  List<CylinderModel> get filteredCylinders {
    if (_selectedTabIndex == 0) return _cylinders;
    final sizes = ['', '5kg', '14.2kg', '19kg'];
    return _cylinders
        .where((c) => c.size == sizes[_selectedTabIndex])
        .toList();
  }

  void setTabIndex(int index) {
    _selectedTabIndex = index;
    notifyListeners();
  }

  void selectCylinder(CylinderModel cylinder) {
    if (_cylinders.isEmpty) {
      _cylinders = List.from(CylinderModel.demoList);
    }
    final existingIndex = _cylinders.indexWhere(
      (c) => c.id == cylinder.id ||
             (c.size.isNotEmpty && c.size.toLowerCase() == cylinder.size.toLowerCase()) ||
             (c.name.isNotEmpty && c.name.toLowerCase() == cylinder.name.toLowerCase()),
    );
    if (existingIndex != -1) {
      _selectedCylinder = _cylinders[existingIndex];
    } else {
      _cylinders.add(cylinder);
      _selectedCylinder = cylinder;
    }
    _quantity = 1;
    notifyListeners();
  }

  void selectCylinderBySize(String size) {
    if (_cylinders.isEmpty) {
      _cylinders = List.from(CylinderModel.demoList);
    }
    final cleanSize = size.toLowerCase().replaceAll(' ', '');
    final match = _cylinders.firstWhere(
      (c) => c.size.toLowerCase().replaceAll(' ', '') == cleanSize ||
             c.name.toLowerCase().contains(cleanSize),
      orElse: () => _cylinders.first,
    );
    selectCylinder(match);
  }

  void setQuantity(int qty) {
    if (qty >= 1 && qty <= 10) {
      _quantity = qty;
      notifyListeners();
    }
  }

  void incrementQuantity() => setQuantity(_quantity + 1);
  void decrementQuantity() => setQuantity(_quantity - 1);

  double get subtotal => (_selectedCylinder?.price ?? 0) * _quantity;
  double get deliveryCharge => _selectedCylinder?.deliveryCharge ?? 0;
  double get total => subtotal + deliveryCharge;

  Future<bool> bookCylinder({
    required String customerId,
    required String customerName,
    required String mobileNumber,
    required String email,
    required String address,
    required String city,
    required String pincode,
    required String deliveryDate,
    required String timeSlot,
    String paymentMethod = 'UPI',
    String paymentStatus = 'PAID',
  }) async {
    if (_selectedCylinder == null) return false;
    
    _isLoading = true;
    notifyListeners();
    
    try {
      final response = await _apiService.createBooking({
        'customerId': customerId,
        'customerName': customerName,
        'mobileNumber': mobileNumber,
        'email': email,
        'deliveryAddress': '$address, $city - $pincode',
        'deliveryCity': city,
        'cylinderSize': _selectedCylinder?.size ?? '14.2kg',
        'quantity': _quantity,
        'amount': total,
        'deliveryDate': deliveryDate,
        'deliveryTimeSlot': timeSlot,
        'bookingChannel': 'App',
        'status': 'RECEIVED',
        'paymentMethod': paymentMethod,
        'paymentStatus': paymentStatus,
        'createdAt': DateTime.now().toIso8601String(),
      });
      
      _isLoading = false;
      notifyListeners();
      return response.statusCode == 200 || response.statusCode == 201;
    } catch (e) {
      debugPrint('Booking error: $e');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }
}
