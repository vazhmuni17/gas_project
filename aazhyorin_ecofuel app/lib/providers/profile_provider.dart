import 'package:flutter/material.dart';
import '../models/user_model.dart';

class ProfileProvider extends ChangeNotifier {
  UserModel? _user;
  final bool _isLoading = false;

  UserModel? get user => _user;
  bool get isLoading => _isLoading;

  void init(UserModel? user) {
    _user = user ?? UserModel.demo;
    notifyListeners();
  }

  void updateProfile({
    String? name,
    String? email,
    String? mobile,
  }) {
    if (_user != null) {
      _user = _user!.copyWith(
        name: name,
        email: email,
        mobile: mobile,
      );
      notifyListeners();
    }
  }
}
