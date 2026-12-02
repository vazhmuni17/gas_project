import 'package:flutter/material.dart';
import '../models/plastic_order_model.dart';

class PlasticProvider extends ChangeNotifier {
  List<PlasticOrderModel> _orders = [];
  int _selectedTabIndex = 0; // 0=All, 1=Scheduled, 2=Completed, 3=Cancelled
  final bool _isLoading = false;

  List<PlasticOrderModel> get orders => _orders;
  int get selectedTabIndex => _selectedTabIndex;
  bool get isLoading => _isLoading;

  void init() {
    _orders = PlasticOrderModel.demoList;
    notifyListeners();
  }

  List<PlasticOrderModel> get filteredOrders {
    if (_selectedTabIndex == 0) return _orders;
    final statuses = ['', 'scheduled', 'completed', 'cancelled'];
    return _orders
        .where((o) => o.status == statuses[_selectedTabIndex])
        .toList();
  }

  void setTabIndex(int index) {
    _selectedTabIndex = index;
    notifyListeners();
  }
}
