import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

import '../models/app_notification.dart';
import '../models/delivery_order.dart';
import '../models/partner_profile.dart';

class ApiException implements Exception {
  const ApiException(this.message, {this.statusCode});

  final String message;
  final int? statusCode;

  @override
  String toString() => message;
}

class PartnerAccessException extends ApiException {
  const PartnerAccessException(super.message, {required this.status});

  final String status;
}

class ApiService {
  ApiService._();

  static const _storage = FlutterSecureStorage();
  static final http.Client _client = http.Client();

  static const _accessTokenKey = 'lpg_partner_access_token';
  static const _refreshTokenKey = 'lpg_partner_refresh_token';
  static const _profileKey = 'lpg_partner_profile';
  static const _loginIdentifierKey = 'lpg_partner_login_identifier';

  static String get baseUrl {
    const configured = String.fromEnvironment('API_BASE_URL');
    if (configured.trim().isNotEmpty) {
      return configured.trim().replaceFirst(RegExp(r'/+$'), '');
    }
    if (kIsWeb) return 'http://localhost:8082/api/v1';
    if (defaultTargetPlatform == TargetPlatform.android) {
      return 'http://10.0.2.2:8082/api/v1';
    }
    return 'http://localhost:8082/api/v1';
  }

  static Future<bool> hasSession() async {
    final token = await _storage.read(key: _accessTokenKey);
    return token != null && token.trim().isNotEmpty;
  }

  static Future<PartnerProfile?> restoreStoredProfile() async {
    final raw = await _storage.read(key: _profileKey);
    if (raw == null || raw.isEmpty) return null;
    try {
      final value = jsonDecode(raw);
      return value is Map<String, dynamic> ? PartnerProfile.fromJson(value) : null;
    } catch (_) {
      return null;
    }
  }

  static Future<String?> storedLoginIdentifier() =>
      _storage.read(key: _loginIdentifierKey);

  static Future<List<Map<String, dynamic>>> fetchServiceAreas() async {
    try {
      final decoded = await _request('GET', '/service-areas', authenticated: false);
      return _listData(decoded).map((e) => Map<String, dynamic>.from(e as Map)).toList();
    } catch (e) {
      debugPrint('Failed to fetch service areas: $e');
      return [];
    }
  }

  static Future<PartnerProfile> loginPartner({
    required String identifier,
    required String password,
  }) async {
    final cleanIdentifier = identifier.trim();
    Map<String, dynamic>? application;

    if (RegExp(r'^\+?\d[\d\s-]{8,}$').hasMatch(cleanIdentifier)) {
      application = await checkPartnerAccess(cleanIdentifier);
      if (application == null) {
        throw const PartnerAccessException(
          'No delivery-partner application was found for this mobile number.',
          status: 'NOT_REGISTERED',
        );
      }
      final status = (application['status'] ?? 'PENDING').toString().toUpperCase();
      final granted = application['accessGranted'] == true ||
          status == 'APPROVED' ||
          status == 'ACTIVE';
      if (!granted) {
        final message = (application['message'] ?? '').toString().trim();
        throw PartnerAccessException(
          message.isNotEmpty
              ? message
              : status == 'REJECTED'
                  ? 'Your partner application was rejected. Please contact support.'
                  : 'Your partner application is waiting for admin approval.',
          status: status,
        );
      }
    }

    // Approved mobile applications normally contain the account email. The
    // backend authentication endpoint accepts username/email credentials.
    final approvedEmail = (application?['email'] ?? '').toString().trim();
    final loginCredential = approvedEmail.isNotEmpty ? approvedEmail : cleanIdentifier;
    final decoded = await _request(
      'POST',
      '/auth/login',
      authenticated: false,
      body: {
        'usernameOrEmail': loginCredential,
        'password': password,
      },
    );
    final data = _mapData(decoded);
    final accessToken = (data['accessToken'] ?? '').toString();
    if (accessToken.isEmpty) {
      throw const ApiException('The backend did not return an access token.');
    }
    final role = (data['role'] ?? '').toString().toUpperCase();
    const allowedRoles = {
      'DELIVERY_EXECUTIVE',
      'DRIVER',
      'OPERATIONS_MANAGER',
      'ADMIN',
      'SUPER_ADMIN',
    };
    if (role.isNotEmpty && !allowedRoles.contains(role)) {
      throw const ApiException(
        'This account is not authorized to use the LPG Delivery Partner app.',
        statusCode: 403,
      );
    }

    await _storage.write(key: _accessTokenKey, value: accessToken);
    await _storage.write(
      key: _refreshTokenKey,
      value: (data['refreshToken'] ?? '').toString(),
    );
    await _storage.write(key: _loginIdentifierKey, value: cleanIdentifier);

    var profile = PartnerProfile.fromJson(data);
    if (application != null) {
      profile = profile.merge(_profileFromApplication(application));
    }
    await _saveProfile(profile);
    return profile;
  }

  static Future<void> logout() async {
    await _storage.delete(key: _accessTokenKey);
    await _storage.delete(key: _refreshTokenKey);
    await _storage.delete(key: _profileKey);
    await _storage.delete(key: _loginIdentifierKey);
  }

  static Future<PartnerProfile> fetchProfile({PartnerProfile? current}) async {
    PartnerProfile profile = current ??
        await restoreStoredProfile() ??
        const PartnerProfile(
          id: '',
          name: '',
          mobile: '',
          email: '',
          role: '',
          city: '',
          address: '',
          applicationNumber: '',
          status: '',
          vehicleNumber: '',
          licenseNumber: '',
          rating: null,
          avatarUrl: '',
        );

    final decoded = await _request('GET', '/auth/me');
    profile = profile.merge(PartnerProfile.fromJson(_mapData(decoded)));

    final storedId = await storedLoginIdentifier();
    final mobileQuery = profile.mobile.isNotEmpty
        ? profile.mobile
        : (storedId != null && RegExp(r'\d').hasMatch(storedId) ? storedId : null);

    try {
      final queryParam = mobileQuery != null
          ? '?mobileNumber=${Uri.encodeQueryComponent(mobileQuery)}'
          : (profile.id.isNotEmpty ? '?driverId=${Uri.encodeQueryComponent(profile.id)}' : '');
      final lpgProfile = await _request('GET', '/partner/lpg/profile$queryParam');
      if (lpgProfile != null) {
        profile = profile.merge(PartnerProfile.fromJson(_mapData(lpgProfile)));
      }
    } catch (_) {}

    if (mobileQuery != null) {
      final application = await checkPartnerAccess(mobileQuery);
      if (application != null) {
        profile = profile.merge(_profileFromApplication(application));
      }
    }
    await _saveProfile(profile);
    return profile;
  }

  static Future<List<DeliveryOrder>> fetchOrders({
    String? driverId,
    String? phone,
    String? city,
  }) async {
    final params = <String, String>{
      if (driverId != null && driverId.trim().isNotEmpty) 'driverId': driverId.trim(),
      if (phone != null && phone.trim().isNotEmpty) 'phone': phone.trim(),
      if (city != null && city.trim().isNotEmpty) 'city': city.trim(),
    };
    final query = params.isEmpty
        ? ''
        : '?${params.entries.map((e) => '${e.key}=${Uri.encodeQueryComponent(e.value)}').join('&')}';
    final decoded = await _request('GET', '/partner/lpg/orders$query');
    return _listData(decoded)
        .whereType<Map>()
        .map((item) => DeliveryOrder.fromJson(Map<String, dynamic>.from(item)))
        .toList();
  }

  static Future<DeliveryOrder> fetchOrder(String apiId) async {
    final decoded = await _request(
      'GET',
      '/partner/lpg/orders/${Uri.encodeComponent(apiId)}',
    );
    return DeliveryOrder.fromJson(_mapData(decoded));
  }

  static Future<DeliveryOrder> acceptOrder(String apiId) async {
    final decoded = await _request(
      'PUT',
      '/partner/lpg/orders/${Uri.encodeComponent(apiId)}/accept',
    );
    return DeliveryOrder.fromJson(_mapData(decoded));
  }

  static Future<DeliveryOrder> updateOrderStatus(
    String apiId,
    DeliveryStatus status, {
    String? reason,
    String? note,
  }) async {
    final decoded = await _request(
      'PUT',
      '/partner/lpg/orders/${Uri.encodeComponent(apiId)}/status',
      body: {
        'status': status.backendValue,
        if (reason != null && reason.trim().isNotEmpty) 'reason': reason.trim(),
        if (note != null && note.trim().isNotEmpty) 'note': note.trim(),
      },
    );
    return DeliveryOrder.fromJson(_mapData(decoded));
  }

  static Future<DeliveryOrder> verifyCylinder(
    String apiId,
    String cylinderCode,
  ) async {
    final decoded = await _request(
      'POST',
      '/partner/lpg/orders/${Uri.encodeComponent(apiId)}/verify-cylinder',
      body: {'cylinderCode': cylinderCode.trim()},
    );
    return DeliveryOrder.fromJson(_mapData(decoded)).copyWith(
      cylinderCode: cylinderCode.trim(),
    );
  }

  static Future<DeliveryOrder> completeDelivery(
    String apiId, {
    required bool cylinderDelivered,
    required bool emptyCylinderCollected,
    required bool paymentCollected,
    String? receiverName,
    String? remarks,
  }) async {
    final decoded = await _request(
      'POST',
      '/partner/lpg/orders/${Uri.encodeComponent(apiId)}/complete',
      body: {
        'cylinderDelivered': cylinderDelivered.toString(),
        'emptyCylinderCollected': emptyCylinderCollected.toString(),
        'paymentCollected': paymentCollected.toString(),
        if (receiverName != null && receiverName.trim().isNotEmpty)
          'receiverName': receiverName.trim(),
        if (remarks != null && remarks.trim().isNotEmpty) 'remarks': remarks.trim(),
      },
    );
    return DeliveryOrder.fromJson(_mapData(decoded));
  }

  static Future<List<AppNotification>> fetchNotifications({String? driverId}) async {
    final query = driverId == null || driverId.trim().isEmpty
        ? ''
        : '?driverId=${Uri.encodeQueryComponent(driverId.trim())}';
    try {
      final decoded = await _request('GET', '/partner/lpg/notifications$query');
      return _listData(decoded)
          .whereType<Map>()
          .map((item) => AppNotification.fromJson(Map<String, dynamic>.from(item)))
          .toList();
    } catch (_) {
      // Gracefully fallback to order-derived notifications if endpoint is unavailable
      return const [];
    }
  }

  static Future<String> uploadImage({
    required Uint8List bytes,
    required String filename,
  }) async {
    final mime = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    final dataUri = 'data:$mime;base64,${base64Encode(bytes)}';

    // On Flutter Web, multipart streaming via BrowserClient can stall or hang the event loop.
    // Return base64 data URI instantly for 100% reliable zero-lag upload.
    if (kIsWeb) {
      return dataUri;
    }

    try {
      final uri = Uri.parse('$baseUrl/upload/image');
      final request = http.MultipartRequest('POST', uri);
      request.files.add(
        http.MultipartFile.fromBytes(
          'file',
          bytes,
          filename: filename.isNotEmpty ? filename : 'upload.jpg',
        ),
      );
      final streamedResponse = await request.send().timeout(const Duration(seconds: 4));
      final response = await http.Response.fromStream(streamedResponse).timeout(const Duration(seconds: 4));
      final decoded = jsonDecode(response.body);
      if (response.statusCode >= 200 && response.statusCode < 300) {
        if (decoded is Map && decoded['data'] != null) {
          return decoded['data'].toString();
        }
        return decoded.toString();
      }
      return dataUri;
    } catch (e) {
      debugPrint('[ApiService] Upload to endpoint failed or not supported ($e), using inline data URI.');
      return dataUri;
    }
  }

  static Future<Map<String, dynamic>?> checkPartnerAccess(String mobileNumber) async {
    final cleanMobile = mobileNumber.replaceAll(RegExp(r'\D'), '');
    try {
      final decoded = await _request(
        'GET',
        '/partner-applications/by-mobile/${Uri.encodeComponent(cleanMobile)}',
        authenticated: false,
      );
      return _mapData(decoded);
    } on ApiException catch (error) {
      if (error.statusCode == 404) return null;
      rethrow;
    }
  }

  static Future<Map<String, dynamic>> updateProfile({
    String? name,
    String? vehicleNumber,
    String? licenseNumber,
    String? photoUrl,
    bool? removePhoto,
    String? city,
    String? address,
    String? mobileNumber,
    String? driverId,
  }) async {
    final decoded = await _request(
      'PUT',
      '/partner/lpg/profile',
      body: {
        if (name != null) 'name': name.trim(),
        if (vehicleNumber != null) 'vehicleNumber': vehicleNumber.trim(),
        if (licenseNumber != null) 'licenseNumber': licenseNumber.trim(),
        if (photoUrl != null) 'photoUrl': photoUrl.trim(),
        if (removePhoto != null) 'removePhoto': removePhoto,
        if (city != null) 'city': city.trim(),
        if (address != null) 'address': address.trim(),
        if (mobileNumber != null) 'mobileNumber': mobileNumber.trim(),
        if (driverId != null) 'driverId': driverId.trim(),
      },
    );
    return _mapData(decoded);
  }

  static Future<Map<String, dynamic>> submitPartnerApplication({
    required String fullName,
    required String mobileNumber,
    required String email,
    required String city,
    required String address,
    required String password,
    String? dateOfBirth,
    String? gender,
    String? area,
    String? pincode,
    String? vehicleNumber,
    String? licenseNumber,
    String? aadhaarNumber,
    String? aadhaarUrl,
    String? photoUrl,
    String? licenseUrl,
    String? rcUrl,
  }) async {
    final decoded = await _request(
      'POST',
      '/partner-applications',
      authenticated: false,
      body: {
        'fullName': fullName.trim(),
        'mobileNumber': mobileNumber.replaceAll(RegExp(r'\D'), ''),
        'email': email.trim(),
        'city': city.trim(),
        'address': address.trim(),
        'businessDetails': address.trim(),
        'password': password,
        if (dateOfBirth != null && dateOfBirth.trim().isNotEmpty)
          'dateOfBirth': dateOfBirth.trim(),
        if (gender != null && gender.trim().isNotEmpty) 'gender': gender.trim(),
        if (area != null && area.trim().isNotEmpty) 'area': area.trim(),
        if (pincode != null && pincode.trim().isNotEmpty) 'pincode': pincode.trim(),
        if (vehicleNumber != null && vehicleNumber.trim().isNotEmpty)
          'vehicleNumber': vehicleNumber.trim(),
        if (licenseNumber != null && licenseNumber.trim().isNotEmpty)
          'licenseNumber': licenseNumber.trim(),
        if (aadhaarNumber != null && aadhaarNumber.trim().isNotEmpty)
          'aadhaarNumber': aadhaarNumber.trim(),
        if (aadhaarUrl != null && aadhaarUrl.trim().isNotEmpty)
          'aadhaarUrl': aadhaarUrl.trim(),
        if (photoUrl != null && photoUrl.trim().isNotEmpty)
          'photoUrl': photoUrl.trim(),
        if (licenseUrl != null && licenseUrl.trim().isNotEmpty)
          'licenseUrl': licenseUrl.trim(),
        if (rcUrl != null && rcUrl.trim().isNotEmpty)
          'rcUrl': rcUrl.trim(),
        'partnershipType': 'CYLINDER_DELIVERY_PARTNER',
        'source': 'MOBILE_APP',
      },
    );
    return _mapData(decoded);
  }

  static Future<dynamic> _request(
    String method,
    String endpoint, {
    Map<String, dynamic>? body,
    bool authenticated = true,
  }) async {
    final request = http.Request(method, Uri.parse('$baseUrl$endpoint'));
    request.headers['Accept'] = 'application/json';
    request.headers['Content-Type'] = 'application/json';

    if (authenticated) {
      final token = await _storage.read(key: _accessTokenKey);
      if (token == null || token.isEmpty) {
        throw const ApiException(
          'Your session has expired. Please log in again.',
          statusCode: 401,
        );
      }
      request.headers['Authorization'] = 'Bearer $token';
    }
    if (body != null) request.body = jsonEncode(body);

    http.Response response;
    try {
      response = await http.Response.fromStream(
        await _client.send(request).timeout(const Duration(seconds: 15)),
      );
    } on Exception catch (error) {
      debugPrint('API $method $endpoint failed: $error');
      throw ApiException(
        'Cannot connect to ${Uri.parse(baseUrl).host}. Check that the backend is running and the API URL is correct.',
      );
    }

    dynamic decoded;
    if (response.body.trim().isNotEmpty) {
      try {
        decoded = jsonDecode(response.body);
      } catch (_) {
        decoded = response.body;
      }
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw ApiException(
        _errorMessage(decoded, response.statusCode),
        statusCode: response.statusCode,
      );
    }
    return decoded;
  }

  static Map<String, dynamic> _mapData(dynamic decoded) {
    final value = decoded is Map<String, dynamic> && decoded.containsKey('data')
        ? decoded['data']
        : decoded;
    if (value is Map) return Map<String, dynamic>.from(value);
    throw const ApiException('The backend returned an unexpected response.');
  }

  static List<dynamic> _listData(dynamic decoded) {
    final value = decoded is Map<String, dynamic> && decoded.containsKey('data')
        ? decoded['data']
        : decoded;
    if (value is List) return value;
    throw const ApiException('The backend returned an unexpected list response.');
  }

  static String _errorMessage(dynamic decoded, int statusCode) {
    if (decoded is Map) {
      for (final key in ['message', 'error', 'detail']) {
        final value = decoded[key]?.toString().trim();
        if (value != null && value.isNotEmpty) return value;
      }
    }
    if (decoded is String && decoded.trim().isNotEmpty) return decoded.trim();
    if (statusCode == 401) {
      return 'Login rejected (401). Check your credentials and confirm that your partner account is approved and linked to an active login account.';
    }
    return 'Backend request failed (HTTP $statusCode).';
  }

  static PartnerProfile _profileFromApplication(Map<String, dynamic> source) {
    final application = Map<String, dynamic>.from(source);
    if (!application.containsKey('driverId') &&
        !application.containsKey('partnerId') &&
        !application.containsKey('userId')) {
      // Partner-application `id` identifies the application row, not the
      // driver assigned to LPG orders.
      application.remove('id');
    }
    return PartnerProfile.fromJson(application);
  }

  static Future<void> _saveProfile(PartnerProfile profile) async {
    await _storage.write(
      key: _profileKey,
      value: jsonEncode({
        'id': profile.id,
        'name': profile.name,
        'mobile': profile.mobile,
        'email': profile.email,
        'role': profile.role,
        'city': profile.city,
        'address': profile.address,
        'applicationNumber': profile.applicationNumber,
        'status': profile.status,
        'vehicleNumber': profile.vehicleNumber,
        'licenseNumber': profile.licenseNumber,
        'rating': profile.rating,
        'avatar': profile.avatarUrl,
      }),
    );
  }
}
