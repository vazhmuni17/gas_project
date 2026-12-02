import 'package:flutter/material.dart';
import '../models/notification_model.dart';
import '../services/api_service.dart';

class NotificationProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();

  List<NotificationModel> _notifications = [];
  bool _isLoading = false;
  String? _error;
  String _selectedCategory = 'ALL';

  List<NotificationModel> get notifications {
    if (_selectedCategory == 'ALL') return _notifications;
    return _notifications.where((n) => n.category == _selectedCategory).toList();
  }

  List<NotificationModel> get allNotifications => _notifications;
  bool get isLoading => _isLoading;
  String? get error => _error;
  String get selectedCategory => _selectedCategory;
  int get unreadCount => _notifications.where((n) => !n.read).length;

  void setCategory(String category) {
    _selectedCategory = category;
    notifyListeners();
  }

  void init() {
    fetchNotifications();
  }

  void addNotification(NotificationModel notif) {
    _notifications.removeWhere((n) => n.id == notif.id);
    _notifications.insert(0, notif);
    notifyListeners();
  }

  Future<void> fetchNotifications() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _apiService.getNotifications();
      dynamic raw = response.data;
      List<dynamic> list = [];

      if (raw is List) {
        list = raw;
      } else if (raw is Map) {
        final d = raw['data'] ?? raw['content'] ?? raw['notifications'];
        if (d is List) list = d;
      }

      if (list.isNotEmpty) {
        _notifications = list
            .map((item) => NotificationModel.fromJson(Map<String, dynamic>.from(item as Map)))
            .toList();
        _notifications.sort((a, b) => b.timestamp.compareTo(a.timestamp));
      } else {
        _notifications = List.from(NotificationModel.demoList);
      }
    } catch (e) {
      debugPrint('[NotificationProvider] fetch error: $e');
      _error = 'Unable to connect to notifications service';
      if (_notifications.isEmpty) {
        _notifications = List.from(NotificationModel.demoList);
      }
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> clearAll() async {
    _notifications.clear();
    notifyListeners();
    try {
      await _apiService.clearNotifications();
    } catch (e) {
      debugPrint('[NotificationProvider] clear error: $e');
    }
  }

  Future<void> markAsRead(String id) async {
    final idx = _notifications.indexWhere((n) => n.id == id);
    if (idx != -1 && !_notifications[idx].read) {
      _notifications[idx] = _notifications[idx].copyWith(read: true);
      notifyListeners();
      try {
        await _apiService.markNotificationRead(id);
      } catch (e) {
        debugPrint('[NotificationProvider] mark read error: $e');
      }
    }
  }

  Future<void> markAllAsRead() async {
    _notifications = _notifications.map((n) => n.copyWith(read: true)).toList();
    notifyListeners();
    try {
      await _apiService.markAllNotificationsRead();
    } catch (e) {
      debugPrint('[NotificationProvider] mark all read error: $e');
    }
  }

  Future<void> deleteNotification(String id) async {
    _notifications.removeWhere((n) => n.id == id);
    notifyListeners();
    try {
      await _apiService.deleteNotification(id);
    } catch (e) {
      debugPrint('[NotificationProvider] delete notification error: $e');
    }
  }
}
