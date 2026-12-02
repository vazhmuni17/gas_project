import 'dart:async';
import 'package:flutter/scheduler.dart';
import 'package:flutter/widgets.dart';

import '../data/api_service.dart';
import '../models/pickup.dart';
import '../services/app_notification_service.dart';
import '../services/outside_notification/outside_notification.dart';
import '../widgets/in_app_notification_banner.dart';

enum LoginResult {
  success,
  invalidCredentials,
  notFound,
  pendingApproval,
  rejected,
  backendError,
}

class AppState extends ChangeNotifier {
  final PickupApiService _apiService;
  PickupApiService get apiService => _apiService;

  Timer? _pollingTimer;
  final Set<String> _knownPickupIds = {};
  bool _hasInitialLoaded = false;

  AppState({PickupApiService? apiService})
      : _apiService = apiService ?? PickupApiService() {
    OutsideNotification.requestPermission();
    fetchPickups();
    _startPolling();
  }

  void _startPolling() {
    _pollingTimer?.cancel();
    _pollingTimer = Timer.periodic(const Duration(seconds: 8), (_) {
      if (isOnline && !_isDisposed) {
        fetchPickups(silent: true);
      }
    });
  }

  final List<Pickup> _pickups = [];

  bool isLoading = false;
  String? errorMessage;
  bool isLoggedIn = false;
  bool isOnline = true;
  String agentName = 'Partner Agent';

  String get agentFirstName {
    final trimmed = agentName.trim();
    if (trimmed.isEmpty) return 'Partner';
    final parts = trimmed.split(' ');
    return parts.first;
  }

  String get agentPhone {
    return activePartnerApplication?['mobileNumber']?.toString() ??
        activePartnerApplication?['phone']?.toString() ??
        '+91 Mobile not set';
  }

  String get agentEmail {
    return activePartnerApplication?['email']?.toString() ?? 'partner@aazhyorin.com';
  }

  void updateAgentName(String newName) {
    agentName = newName;
    if (activePartnerApplication != null) {
      activePartnerApplication!['fullName'] = newName;
      activePartnerApplication!['name'] = newName;
    }
    notifyListeners();
  }

  List<Pickup> get pickups => List.unmodifiable(_pickups);

  List<Pickup> get todayPickups {
    final now = DateTime.now();
    final todayList = _pickups.where((pickup) {
      final isSameDay = pickup.date.year == now.year &&
          pickup.date.month == now.month &&
          pickup.date.day == now.day;
      return isSameDay && pickup.status != PickupStatus.cancelled;
    }).toList();

    if (todayList.isNotEmpty) return todayList;

    // Fallback if backend items have different dates: return upcoming and in-progress pickups
    return _pickups
        .where((pickup) =>
            pickup.status == PickupStatus.upcoming ||
            pickup.status == PickupStatus.inProgress)
        .toList();
  }

  Pickup get activePickup => _pickups.firstWhere(
        (pickup) => pickup.status == PickupStatus.inProgress,
        orElse: () => _pickups.isNotEmpty
            ? _pickups.first
            : Pickup(
                id: 'N/A',
                customer: 'No Active Pickup',
                phone: '',
                address: 'N/A',
                time: 'N/A',
                date: DateTime.now(),
                wasteType: 'N/A',
                expectedWeight: '0 kg',
                bags: 0,
                status: PickupStatus.upcoming,
                isBusiness: false,
                notes: '',
                instructions: '',
                priority: 'Low',
              ),
      );

  bool get hasActivePickup =>
      _pickups.any((pickup) => pickup.status == PickupStatus.inProgress);

  int get completedToday => todayPickups
      .where((pickup) => pickup.status == PickupStatus.completed)
      .length;

  int get totalPoints => _pickups.fold(0, (sum, item) => sum + item.points);

  double get totalEarnings =>
      _pickups.fold(0.0, (sum, item) => sum + item.earnings);

  Future<void> fetchPickups({bool silent = false}) async {
    if (!silent) {
      isLoading = true;
      errorMessage = null;
      notifyListeners();
    }

    try {
      final list = await _apiService.fetchPickups();

      if (_hasInitialLoaded) {
        for (final p in list) {
          if (!_knownPickupIds.contains(p.id) &&
              (p.status == PickupStatus.upcoming ||
                  p.status == PickupStatus.inProgress)) {
            AppNotificationService.instance.notifyPickupAssigned(p);
          }
        }
      } else {
        _hasInitialLoaded = true;
        // On initial startup or login, if pickups are already waiting, notify agent
        final activeList = list
            .where((p) =>
                p.status == PickupStatus.upcoming ||
                p.status == PickupStatus.inProgress)
            .toList();
        if (activeList.isNotEmpty) {
          Future.delayed(const Duration(milliseconds: 700), () {
            if (!_isDisposed) {
              AppNotificationService.instance.dispatch(
                title: 'Active Pickups Ready ♻️',
                message: 'You have ${activeList.length} pickup task(s) active and assigned.',
                type: InAppNotificationType.pickup,
                tag: 'initial_active_pickups',
              );
            }
          });
        }
      }

      _knownPickupIds.clear();
      _knownPickupIds.addAll(list.map((p) => p.id));

      _pickups.clear();
      _pickups.addAll(list);
    } catch (e) {
      if (!silent) {
        errorMessage = 'Failed to fetch pickups from backend: $e';
      }
    } finally {
      if (!silent) {
        isLoading = false;
      }
      notifyListeners();
    }
  }

  Future<LoginResult> login(String identifier, String password) async {
    final cleanIdentifier = identifier.trim();
    final cleanPassword = password.trim();
    if (cleanIdentifier.isEmpty || cleanPassword.isEmpty) {
      return LoginResult.invalidCredentials;
    }

    final res = await _apiService.partnerLogin(cleanIdentifier, cleanPassword);
    if (res['success'] == true) {
      final data = res['data'] as Map<String, dynamic>?;
      if (data != null) {
        if (data['name'] != null && (data['name'] as String).isNotEmpty) {
          agentName = data['name'] as String;
        }
        activePartnerApplication = data;
      }
      isLoggedIn = true;
      _pickups.clear();
      await fetchPickups();
      notifyListeners();
      return LoginResult.success;
    }

    final msg = (res['message'] as String? ?? '').toLowerCase();
    if (msg.contains('not found') || msg.contains('no partner account')) {
      return LoginResult.notFound;
    } else if (msg.contains('pending')) {
      return LoginResult.pendingApproval;
    } else if (msg.contains('reject')) {
      return LoginResult.rejected;
    } else if (msg.contains('invalid password') || msg.contains('bad request')) {
      return LoginResult.invalidCredentials;
    } else if (msg.contains('unreachable') || msg.contains('cannot connect') || msg.contains('verify backend')) {
      return LoginResult.backendError;
    }

    return LoginResult.invalidCredentials;
  }

  Future<void> loginWithOtp() async {
    isLoggedIn = true;
    _pickups.clear();
    await fetchPickups();
    notifyListeners();
  }

  void logout() {
    isLoggedIn = false;
    activePartnerApplication = null;
    errorMessage = null;
    _pickups.clear();
    notifyListeners();
  }

  Future<bool> updatePartnerProfile(Map<String, dynamic> updates) async {
    final current = activePartnerApplication != null
        ? Map<String, dynamic>.from(activePartnerApplication!)
        : <String, dynamic>{};

    current.addAll(updates);
    if (updates['name'] != null && updates['name'].toString().isNotEmpty) {
      agentName = updates['name'].toString();
      current['fullName'] = updates['name'].toString();
    } else if (updates['fullName'] != null && updates['fullName'].toString().isNotEmpty) {
      agentName = updates['fullName'].toString();
    }

    activePartnerApplication = current;
    notifyListeners();

    final identifier = current['id']?.toString() ??
        current['mobileNumber']?.toString() ??
        current['email']?.toString() ??
        '';

    if (identifier.isNotEmpty) {
      return await _apiService.updatePartnerProfile(identifier, updates);
    }
    return true;
  }

  bool toggleOnline() {
    if (isOnline && hasActivePickup) return false;
    isOnline = !isOnline;
    notifyListeners();
    return true;
  }

  void startPickup(Pickup pickup) {
    _replace(pickup.copyWith(status: PickupStatus.inProgress));
    AppNotificationService.instance.notifyPickupStarted(pickup);
  }

  Future<void> completePickup(PickupDraft draft) async {
    final weightVal = double.tryParse(draft.exactWeight.trim()) ?? 5.0;
    
    // Update local state immediately
    _replace(
      draft.pickup.copyWith(
        status: PickupStatus.completed,
        wasteType: draft.wasteType,
        actualWeight: draft.resolvedWeight,
        bags: draft.quantity,
        earnings: draft.estimatedEarnings,
        points: draft.estimatedPoints,
      ),
    );

    AppNotificationService.instance.notifyPickupCompleted(
      displayId: draft.pickup.displayId,
      customer: draft.pickup.customer,
      earnings: draft.estimatedEarnings,
      points: draft.estimatedPoints,
      weight: draft.resolvedWeight,
    );

    // Persist to backend
    await _apiService.completePickup(draft.pickup.id, weightVal);
  }

  Future<void> cancelPickup(Pickup pickup, String reason) async {
    _replace(pickup.copyWith(
      status: PickupStatus.cancelled,
      cancelReason: reason,
    ));

    AppNotificationService.instance.notifyPickupCancelled(pickup, reason);

    await _apiService.cancelPickup(pickup.id);
  }

  void failPickup(Pickup pickup, String reason) {
    _replace(pickup.copyWith(
      status: PickupStatus.failed,
      cancelReason: reason,
    ));

    AppNotificationService.instance.notifyPickupFailed(pickup, reason);
  }

  Pickup refreshed(String id) => _pickups.firstWhere(
        (item) => item.id == id,
        orElse: () => activePickup,
      );

  Map<String, dynamic>? activePartnerApplication;

  Future<Map<String, dynamic>?> submitPartnerApplication(Map<String, dynamic> data) async {
    final result = await _apiService.submitPartnerApplication(data);
    if (result != null) {
      activePartnerApplication = result;
      if (data['fullName'] != null && (data['fullName'] as String).isNotEmpty) {
        agentName = data['fullName'] as String;
      }
      notifyListeners();
    }
    return result;
  }

  Future<bool> approvePartnerApplication(String id) async {
    final ok = await _apiService.updatePartnerApplicationStatus(id, 'APPROVED');
    if (ok && activePartnerApplication != null) {
      activePartnerApplication!['status'] = 'APPROVED';
      notifyListeners();
    }
    return ok;
  }

  Future<String?> checkPartnerApplicationStatus(String id) async {
    final record = await _apiService.fetchPartnerApplicationById(id);
    if (record != null && record['status'] != null) {
      final statusStr = (record['status'] as String).toUpperCase();
      if (activePartnerApplication != null) {
        activePartnerApplication!['status'] = statusStr;
      } else {
        activePartnerApplication = record;
      }
      notifyListeners();
      return statusStr;
    }
    return null;
  }

  void _replace(Pickup pickup) {
    final index = _pickups.indexWhere((item) => item.id == pickup.id);
    if (index >= 0) {
      _pickups[index] = pickup;
    } else {
      _pickups.add(pickup);
    }
    notifyListeners();
  }

  bool _isDisposed = false;
  bool _notificationScheduled = false;

  @override
  void dispose() {
    _isDisposed = true;
    _pollingTimer?.cancel();
    super.dispose();
  }

  @override
  void notifyListeners() {
    if (_isDisposed) return;
    try {
      final binding = WidgetsBinding.instance;
      if (binding.schedulerPhase == SchedulerPhase.persistentCallbacks ||
          binding.buildOwner?.debugBuilding == true) {
        if (!_notificationScheduled) {
          _notificationScheduled = true;
          binding.addPostFrameCallback((_) {
            _notificationScheduled = false;
            if (!_isDisposed) {
              super.notifyListeners();
            }
          });
        }
        return;
      }
    } catch (_) {}
    super.notifyListeners();
  }
}
