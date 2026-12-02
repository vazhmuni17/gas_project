import 'dart:convert';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user_model.dart';
import '../services/api_service.dart';

class AuthProvider extends ChangeNotifier {
  static const String _userPrefsKey = 'auth_user_data';

  final ApiService _apiService = ApiService();
  UserModel? _user;
  bool _isLoading = false;
  bool _isLoggedIn = false;
  String? _errorMessage;

  UserModel? get user => _user;
  bool get isLoading => _isLoading;
  bool get isLoggedIn => _isLoggedIn;
  String? get errorMessage => _errorMessage;

  void setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }

  Future<bool> login(String mobile, String password) async {
    _errorMessage = null;
    setLoading(true);
    try {
      final response = await _apiService.login(mobile, password);
      if (response.statusCode == 200) {
        final data = response.data['data'];
        if (data == null) {
          _errorMessage = 'Invalid response from server';
          setLoading(false);
          return false;
        }
        final token = data['accessToken']?.toString() ?? '';
        final Map<String, dynamic> userData = (data['user'] != null && data['user'] is Map)
            ? Map<String, dynamic>.from(data['user'])
            : (data is Map ? Map<String, dynamic>.from(data) : <String, dynamic>{});
        
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('auth_token', token);
        
        _user = UserModel.fromJson(userData);
        await prefs.setString(_userPrefsKey, jsonEncode(_user!.toJson()));
        _isLoggedIn = true;
        setLoading(false);
        return true;
      }
    } on DioException catch (e) {
      debugPrint('Login error: $e');
      if (e.response?.data != null && e.response?.data['message'] != null) {
        _errorMessage = e.response?.data['message'].toString();
      } else {
        _errorMessage = e.message ?? 'Login failed. Please check backend network connection.';
      }
    } catch (e) {
      debugPrint('Login error: $e');
      _errorMessage = e.toString();
    }
    setLoading(false);
    return false;
  }

  Future<bool> loginWithGoogle() async {
    _errorMessage = null;
    setLoading(true);
    await Future.delayed(const Duration(milliseconds: 600));
    try {
      final googleUser = UserModel(
        id: 'google-user-${DateTime.now().millisecondsSinceEpoch}',
        consumerId: 'ECO-${DateTime.now().millisecondsSinceEpoch % 1000000}',
        name: 'Google Customer',
        mobile: '9876543210',
        email: 'customer@gmail.com',
      );
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('auth_token', 'mock-google-token');
      _user = googleUser;
      await prefs.setString(_userPrefsKey, jsonEncode(_user!.toJson()));
      _isLoggedIn = true;
      setLoading(false);
      return true;
    } catch (e) {
      debugPrint('Google login error: $e');
      _errorMessage = 'Google sign-in failed. Please try again.';
      setLoading(false);
      return false;
    }
  }

  // Dio error response bodies may be maps, strings, or lists.
  // Avoid indexing a string with ['message'] (causes a Dart type error on Web).
  String _registrationError(Object error) {
    if (error is DioException) {
      final data = error.response?.data;
      if (data is Map) {
        final message = data['message'] ?? data['error'] ?? data['detail'];
        if (message != null && message.toString().trim().isNotEmpty) {
          return message.toString();
        }
      } else if (data is String && data.trim().isNotEmpty) {
        return data;
      }
      switch (error.response?.statusCode) {
        case 400:
          return 'Please check your registration details.';
        case 401:
        case 403:
          return 'Registration request was rejected. Check backend security configuration.';
        case 409:
          return 'An account with this email or mobile number already exists.';
        default:
          return error.message ?? 'Registration failed. Please try again.';
      }
    }
    return 'Registration failed. Please try again.';
  }

  Future<bool> signUp({
    required String name,
    required String mobile,
    required String email,
    required String password,
  }) async {
    _errorMessage = null;
    setLoading(true);
    try {
      final response = await _apiService.register({
        'name': name.trim(),
        'mobile': mobile.trim(),
        'email': email.trim(),
        'password': password,
        'username': mobile.trim(),
        'role': 'CUSTOMER',
      });
      if (response.statusCode == 200 || response.statusCode == 201) {
        return true;
      }
      _errorMessage = 'Registration failed (HTTP ${response.statusCode}).';
    } catch (error) {
      debugPrint('SignUp error: $error');
      _errorMessage = _registrationError(error);
    } finally {
      setLoading(false);
    }
    return false;
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('auth_token');
    await prefs.remove(_userPrefsKey);
    _user = null;
    _isLoggedIn = false;
    notifyListeners();
  }

  Future<void> checkAuthStatus() async {
    final prefs = await SharedPreferences.getInstance();
    final cachedUserJson = prefs.getString(_userPrefsKey);
    if (cachedUserJson != null && cachedUserJson.isNotEmpty) {
      try {
        final Map<String, dynamic> data = jsonDecode(cachedUserJson);
        _user = UserModel.fromJson(data);
        _isLoggedIn = true;
        notifyListeners();
      } catch (e) {
        debugPrint('Error decoding cached user: $e');
      }
    }

    final token = prefs.getString('auth_token');
    if (token != null) {
      try {
        final response = await _apiService.getCurrentUser();
        if (response.statusCode == 200) {
          final serverUser = UserModel.fromJson(response.data['data']);
          // Keep locally updated fields if server doesn't provide them
          _user = _user != null
              ? serverUser.copyWith(
                  profileImage: _user!.profileImage ?? serverUser.profileImage,
                )
              : serverUser;
          await prefs.setString(_userPrefsKey, jsonEncode(_user!.toJson()));
          _isLoggedIn = true;
          notifyListeners();
        }
      } catch (e) {
        // If offline or request fails, keep cached user if present
        if (_user == null) {
          await logout();
        }
      }
    }
  }

  /// Update user profile details and profile photo, persisted locally
  Future<void> updateUserProfile({
    String? name,
    String? mobile,
    String? email,
    String? profileImage,
    bool removeProfileImage = false,
  }) async {
    final current = _user ?? UserModel.demo;
    _user = current.copyWith(
      name: (name != null && name.trim().isNotEmpty) ? name.trim() : current.name,
      mobile: (mobile != null && mobile.trim().isNotEmpty) ? mobile.trim() : current.mobile,
      email: (email != null && email.trim().isNotEmpty) ? email.trim() : current.email,
      profileImage: profileImage,
      clearProfileImage: removeProfileImage,
    );
    _isLoggedIn = true;

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_userPrefsKey, jsonEncode(_user!.toJson()));
    notifyListeners();
  }

  /// Remove user profile photo
  Future<void> removeProfilePhoto() async {
    await updateUserProfile(removeProfileImage: true);
  }

  /// Load demo user for previewing screens without login flow
  void loadDemoUser() {
    _user = UserModel.demo;
    _isLoggedIn = true;
    notifyListeners();
  }
}
