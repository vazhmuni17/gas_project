import 'package:flutter/widgets.dart';

import '../models/app_notification.dart';
import '../models/delivery_order.dart';
import '../models/partner_profile.dart';
import '../services/api_service.dart';
import '../services/app_notification_service.dart';

class AppController extends ChangeNotifier {
  bool _initialized = false;
  bool _loggedIn = false;
  bool _loading = false;
  bool _connected = false;
  int _tabIndex = 0;
  String? _errorMessage;
  DateTime? _lastSyncAt;
  PartnerProfile? _profile;
  List<DeliveryOrder> _orders = const [];
  List<AppNotification> _notifications = const [];
  final Set<String> _busyOrderIds = <String>{};

  bool get initialized => _initialized;
  bool get loggedIn => _loggedIn;
  bool get loading => _loading;
  bool get connected => _connected;
  int get tabIndex => _tabIndex;
  String? get errorMessage => _errorMessage;
  DateTime? get lastSyncAt => _lastSyncAt;
  PartnerProfile? get profile => _profile;
  List<DeliveryOrder> get orders => List.unmodifiable(_orders);
  List<AppNotification> get notifications => List.unmodifiable(_notifications);
  int get unreadNotificationCount => _notifications.where((item) => !item.read).length;

  DeliveryOrder? get activeOrder {
    for (final order in _orders) {
      if (!order.isFinished) return order;
    }
    return null;
  }

  List<DeliveryOrder> get completedOrders =>
      _orders.where((order) => order.status == DeliveryStatus.completed).toList();

  int get completedCount => completedOrders.length;
  int get cancelledCount =>
      _orders.where((order) => order.status == DeliveryStatus.cancelled).length;
  int get inProgressCount =>
      _orders.where((order) => !order.isFinished).length;

  int get totalEarnings =>
      completedOrders.fold(0, (sum, order) => sum + order.earning);

  int earningsForPeriod(DateTime start, DateTime end) => completedOrders
      .where((order) {
        final date = order.activityDate;
        return date != null && !date.isBefore(start) && date.isBefore(end);
      })
      .fold(0, (sum, order) => sum + order.earning);

  List<DeliveryOrder> completedForPeriod(DateTime start, DateTime end) =>
      completedOrders.where((order) {
        final date = order.activityDate;
        return date != null && !date.isBefore(start) && date.isBefore(end);
      }).toList();

  DeliveryOrder? orderById(String id) {
    for (final order in _orders) {
      if (order.id == id || order.apiId == id) return order;
    }
    return null;
  }

  bool isOrderBusy(String id) => _busyOrderIds.contains(id);

  Future<void> initialize() async {
    if (_initialized) return;
    _loading = true;
    notifyListeners();
    try {
      _loggedIn = await ApiService.hasSession();
      if (_loggedIn) {
        _profile = await ApiService.restoreStoredProfile();
        await _refreshAllInternal();
      }
    } on ApiException catch (error) {
      _errorMessage = error.message;
      if (error.statusCode == 401 || error.statusCode == 403) {
        await ApiService.logout();
        _loggedIn = false;
      }
    } finally {
      _initialized = true;
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> login(String identifier, String password) async {
    _loading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      _profile = await ApiService.loginPartner(
        identifier: identifier,
        password: password,
      );
      _loggedIn = true;
      await _refreshAllInternal();
    } catch (_) {
      _loggedIn = false;
      await ApiService.logout();
      rethrow;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> refreshAll() async {
    if (!_loggedIn) return;
    _loading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      await _refreshAllInternal();
    } on ApiException catch (error) {
      _connected = false;
      _errorMessage = error.message;
      if (error.statusCode == 401 || error.statusCode == 403) {
        await logout();
      }
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> updateProfileDetails({
    String? name,
    String? vehicleNumber,
    String? licenseNumber,
    String? photoUrl,
    bool? removePhoto,
    String? city,
    String? address,
  }) async {
    _loading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      await ApiService.updateProfile(
        name: name,
        vehicleNumber: vehicleNumber,
        licenseNumber: licenseNumber,
        photoUrl: photoUrl,
        removePhoto: removePhoto,
        city: city,
        address: address,
        mobileNumber: _profile?.mobile,
        driverId: _profile?.id,
      );
      if (removePhoto == true) {
        _profile = _profile?.copyWith(avatarUrl: '');
      } else if (photoUrl != null && photoUrl.isNotEmpty) {
        _profile = _profile?.copyWith(avatarUrl: photoUrl);
      }
      if (vehicleNumber != null) {
        _profile = _profile?.copyWith(vehicleNumber: vehicleNumber);
      }
      if (licenseNumber != null) {
        _profile = _profile?.copyWith(licenseNumber: licenseNumber);
      }
      if (name != null) {
        _profile = _profile?.copyWith(name: name);
      }
      _profile = await ApiService.fetchProfile(current: _profile);
    } on ApiException catch (error) {
      _errorMessage = error.message;
      rethrow;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> refreshOrders() async {
    if (!_loggedIn) return;
    _errorMessage = null;
    try {
      final prevOrderIds = _orders.map((o) => o.apiId).toSet();
      _orders = await ApiService.fetchOrders(
        driverId: _profile?.id,
        phone: _profile?.mobile,
        city: _profile?.city,
      );
      _sortOrders();
      if (prevOrderIds.isNotEmpty) {
        for (final o in _orders) {
          if (!prevOrderIds.contains(o.apiId) &&
              (o.status == DeliveryStatus.assigned ||
                  o.status == DeliveryStatus.upcoming)) {
            AppNotificationService.instance.notifyOrderAssigned(o);
          }
        }
      }
      await _refreshNotifications();
      _connected = true;
      _lastSyncAt = DateTime.now();
    } on ApiException catch (error) {
      _connected = false;
      _errorMessage = error.message;
    } finally {
      notifyListeners();
    }
  }

  Future<void> _refreshAllInternal() async {
    _profile = await ApiService.fetchProfile(current: _profile);
    final prevOrderIds = _orders.map((o) => o.apiId).toSet();
    _orders = await ApiService.fetchOrders(
      driverId: _profile?.id,
      phone: _profile?.mobile,
      city: _profile?.city,
    );
    _sortOrders();
    if (prevOrderIds.isNotEmpty) {
      for (final o in _orders) {
        if (!prevOrderIds.contains(o.apiId) &&
            (o.status == DeliveryStatus.assigned ||
                o.status == DeliveryStatus.upcoming)) {
          AppNotificationService.instance.notifyOrderAssigned(o);
        }
      }
    }
    await _refreshNotifications();
    _connected = true;
    _lastSyncAt = DateTime.now();
  }

  Future<void> _refreshNotifications() async {
    List<AppNotification> backendItems;
    try {
      backendItems = await ApiService.fetchNotifications(driverId: _profile?.id);
    } on ApiException {
      backendItems = const [];
    }
    _notifications = backendItems.isNotEmpty
        ? backendItems
        : _orders.map(AppNotification.fromOrder).toList();
    _notifications.sort((a, b) {
      final left = a.createdAt ?? DateTime.fromMillisecondsSinceEpoch(0);
      final right = b.createdAt ?? DateTime.fromMillisecondsSinceEpoch(0);
      return right.compareTo(left);
    });
  }

  Future<DeliveryOrder?> acceptOrder(String id) async {
    final order = orderById(id);
    if (order == null) return null;
    final updated = await _mutateOrder(order, () => ApiService.acceptOrder(order.apiId));
    if (updated != null) {
      AppNotificationService.instance.notifyOrderAccepted(updated);
    }
    return updated;
  }

  Future<DeliveryOrder?> updateOrderStatus(String id, DeliveryStatus status) async {
    final order = orderById(id);
    if (order == null) return null;
    final updated = await _mutateOrder(
      order,
      () => ApiService.updateOrderStatus(order.apiId, status),
    );
    if (updated != null) {
      if (status == DeliveryStatus.outForDelivery) {
        AppNotificationService.instance.notifyOutForDelivery(updated);
      } else if (status == DeliveryStatus.reached) {
        AppNotificationService.instance.notifyReachedCustomer(updated);
      }
    }
    return updated;
  }

  Future<DeliveryOrder?> verifyCylinder(String id, String cylinderCode) async {
    final order = orderById(id);
    if (order == null) return null;
    final updated = await _mutateOrder(
      order,
      () => ApiService.verifyCylinder(order.apiId, cylinderCode),
    );
    if (updated != null) {
      AppNotificationService.instance.notifyCylinderVerified(updated);
    }
    return updated;
  }

  Future<DeliveryOrder?> completeDelivery(
    String id, {
    required bool cylinderDelivered,
    required bool emptyCylinderCollected,
    required bool paymentCollected,
    String? receiverName,
    String? remarks,
  }) async {
    final order = orderById(id);
    if (order == null) return null;
    final updated = await _mutateOrder(
      order,
      () => ApiService.completeDelivery(
        order.apiId,
        cylinderDelivered: cylinderDelivered,
        emptyCylinderCollected: emptyCylinderCollected,
        paymentCollected: paymentCollected,
        receiverName: receiverName,
        remarks: remarks,
      ),
    );
    if (updated != null) {
      AppNotificationService.instance.notifyDeliveryCompleted(updated);
    }
    return updated;
  }

  Future<DeliveryOrder?> reportIssue(
    String id, {
    required String reason,
    required String note,
  }) async {
    final order = orderById(id);
    if (order == null) return null;
    final updated = await _mutateOrder(
      order,
      () => ApiService.updateOrderStatus(
        order.apiId,
        DeliveryStatus.cancelled,
        reason: reason,
        note: note,
      ),
    );
    if (updated != null) {
      AppNotificationService.instance.notifyDeliveryCancelled(updated, reason);
    }
    return updated;
  }

  Future<DeliveryOrder?> _mutateOrder(
    DeliveryOrder current,
    Future<DeliveryOrder> Function() request,
  ) async {
    _busyOrderIds.add(current.apiId);
    _errorMessage = null;
    notifyListeners();
    try {
      final updated = await request();
      _upsertOrder(updated);
      await _refreshNotifications();
      _connected = true;
      _lastSyncAt = DateTime.now();
      return updated;
    } on ApiException catch (error) {
      _connected = false;
      _errorMessage = error.message;
      return null;
    } finally {
      _busyOrderIds.remove(current.apiId);
      notifyListeners();
    }
  }

  void _upsertOrder(DeliveryOrder updated) {
    final index = _orders.indexWhere(
      (item) => item.apiId == updated.apiId || item.id == updated.id,
    );
    if (index == -1) {
      _orders = [..._orders, updated];
    } else {
      final copy = [..._orders];
      copy[index] = updated;
      _orders = copy;
    }
    _sortOrders();
  }

  void _sortOrders() {
    _orders.sort((a, b) {
      if (a.isFinished != b.isFinished) return a.isFinished ? 1 : -1;
      final left = a.activityDate ?? DateTime.fromMillisecondsSinceEpoch(0);
      final right = b.activityDate ?? DateTime.fromMillisecondsSinceEpoch(0);
      return right.compareTo(left);
    });
  }

  Future<void> logout() async {
    await ApiService.logout();
    _loggedIn = false;
    _connected = false;
    _tabIndex = 0;
    _profile = null;
    _orders = const [];
    _notifications = const [];
    _errorMessage = null;
    notifyListeners();
  }

  void setTab(int value) {
    _tabIndex = value;
    notifyListeners();
  }

  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }
}

class AppScope extends InheritedNotifier<AppController> {
  const AppScope({
    super.key,
    required AppController controller,
    required super.child,
  }) : super(notifier: controller);

  static AppController of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'AppScope was not found in the widget tree.');
    return scope!.notifier!;
  }
}
