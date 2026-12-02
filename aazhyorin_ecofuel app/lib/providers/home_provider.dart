import 'package:flutter/material.dart';
import '../models/cylinder_model.dart';

class HomeProvider extends ChangeNotifier {
  List<CylinderModel> _cylinders = [];
  int _currentBannerIndex = 0;
  final bool _isLoading = false;

  List<CylinderModel> get cylinders => _cylinders;
  int get currentBannerIndex => _currentBannerIndex;
  bool get isLoading => _isLoading;

  void init() {
    _cylinders = CylinderModel.demoList;
    notifyListeners();
  }

  void setBannerIndex(int index) {
    _currentBannerIndex = index;
    notifyListeners();
  }
}
