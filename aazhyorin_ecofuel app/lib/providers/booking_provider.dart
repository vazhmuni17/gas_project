import 'package:flutter/material.dart';
import '../models/booking_model.dart';
import '../models/plastic_order_model.dart';
import '../models/connection_application_model.dart';
import '../services/api_service.dart';

class BookingProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();

  int _selectedCategoryIndex = 0; // 0=Cylinder Refills, 1=Plastic Pickups, 2=Gas Connections
  int _selectedStatusIndex = 0;   // 0=All, 1=Ongoing/Pending, 2=Completed/Approved, 3=Cancelled

  bool _isLoading = false;
  String? _error;

  List<BookingModel> _cylinderBookings = [];
  List<PlasticOrderModel> _plasticPickups = [];
  List<ConnectionApplicationModel> _connections = [];

  int get selectedCategoryIndex => _selectedCategoryIndex;
  int get selectedStatusIndex => _selectedStatusIndex;
  bool get isLoading => _isLoading;
  String? get error => _error;

  List<BookingModel> get cylinderBookings => _cylinderBookings;
  List<PlasticOrderModel> get plasticPickups => _plasticPickups;
  List<ConnectionApplicationModel> get connections => _connections;

  Future<void> init({String? customerId}) async {
    await fetchAllData(customerId: customerId);
  }

  Future<void> fetchAllData({String? customerId}) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      // 1. Fetch Cylinder Refill Bookings
      try {
        List<dynamic> rawList = [];
        var resp = await _apiService.getAllBookings(customerId: customerId);
        var data = resp.data is Map ? resp.data['data'] : resp.data;
        if (data is List && data.isNotEmpty) {
          rawList = data;
        } else if (customerId != null && customerId.isNotEmpty) {
          resp = await _apiService.getBookingsForCustomer(customerId);
          data = resp.data is Map ? resp.data['data'] : resp.data;
          if (data is List) rawList = data;
        }

        _cylinderBookings = rawList
            .map((item) => BookingModel.fromJson(Map<String, dynamic>.from(item as Map)))
            .toList();
        _cylinderBookings.sort((a, b) => b.orderDate.compareTo(a.orderDate));
      } catch (_) {
        _cylinderBookings = [];
      }

      // 2. Fetch Plastic Pickups
      try {
        List<dynamic> rawList = [];
        var resp = await _apiService.getAllPickups(customerId: customerId);
        var data = resp.data is Map ? resp.data['data'] : resp.data;
        if (data is List && data.isNotEmpty) {
          rawList = data;
        } else if (customerId != null && customerId.isNotEmpty) {
          resp = await _apiService.getPickupsForCustomer(customerId);
          data = resp.data is Map ? resp.data['data'] : resp.data;
          if (data is List) rawList = data;
        }

        _plasticPickups = rawList
            .map((item) => PlasticOrderModel.fromJson(Map<String, dynamic>.from(item as Map)))
            .toList();
        _plasticPickups.sort((a, b) => b.pickupDate.compareTo(a.pickupDate));
      } catch (_) {
        _plasticPickups = [];
      }

      // 3. Fetch Gas Connection Applications
      try {
        var resp = await _apiService.getAllConnections();
        var data = resp.data is Map ? resp.data['data'] : resp.data;
        List<dynamic> rawList = data is List ? data : [];

        _connections = rawList
            .map((item) => ConnectionApplicationModel.fromJson(Map<String, dynamic>.from(item as Map)))
            .toList();
        _connections.sort((a, b) => b.applicationDate.compareTo(a.applicationDate));
      } catch (_) {
        _connections = [];
      }
    } catch (e) {
      _error = 'Unable to load booking history from backend DB.';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  void setCategoryIndex(int index) {
    _selectedCategoryIndex = index;
    notifyListeners();
  }

  void setStatusIndex(int index) {
    _selectedStatusIndex = index;
    notifyListeners();
  }

  // Filtered lists per category & status
  List<BookingModel> get filteredCylinderBookings {
    if (_selectedStatusIndex == 0) return _cylinderBookings;
    if (_selectedStatusIndex == 1) {
      return _cylinderBookings.where((b) => b.status.toLowerCase() == 'ongoing' || b.status.toLowerCase() == 'pending').toList();
    } else if (_selectedStatusIndex == 2) {
      return _cylinderBookings.where((b) => b.status.toLowerCase() == 'delivered' || b.status.toLowerCase() == 'completed' || b.status.toLowerCase() == 'paid').toList();
    } else {
      return _cylinderBookings.where((b) => b.status.toLowerCase() == 'cancelled' || b.status.toLowerCase() == 'rejected').toList();
    }
  }

  List<PlasticOrderModel> get filteredPlasticPickups {
    if (_selectedStatusIndex == 0) return _plasticPickups;
    if (_selectedStatusIndex == 1) {
      return _plasticPickups.where((p) => p.status.toLowerCase() == 'scheduled' || p.status.toLowerCase() == 'pending').toList();
    } else if (_selectedStatusIndex == 2) {
      return _plasticPickups.where((p) => p.status.toLowerCase() == 'completed' || p.status.toLowerCase() == 'delivered').toList();
    } else {
      return _plasticPickups.where((p) => p.status.toLowerCase() == 'cancelled' || p.status.toLowerCase() == 'rejected').toList();
    }
  }

  List<ConnectionApplicationModel> get filteredConnections {
    if (_selectedStatusIndex == 0) return _connections;
    if (_selectedStatusIndex == 1) {
      return _connections.where((c) => c.status.toLowerCase() == 'pending' || c.status.toLowerCase() == 'submitted').toList();
    } else if (_selectedStatusIndex == 2) {
      return _connections.where((c) => c.status.toLowerCase() == 'approved' || c.status.toLowerCase() == 'active' || c.status.toLowerCase() == 'completed').toList();
    } else {
      return _connections.where((c) => c.status.toLowerCase() == 'rejected' || c.status.toLowerCase() == 'cancelled').toList();
    }
  }
}
