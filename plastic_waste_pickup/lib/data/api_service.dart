import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';
import '../models/pickup.dart';

class PickupApiService {
  static const String _defaultBaseUrl = 'http://localhost:8082/api/v1';

  final String baseUrl;
  final http.Client _client;

  PickupApiService({String? baseUrl, http.Client? client})
      : baseUrl = baseUrl ?? _defaultBaseUrl,
        _client = client ?? http.Client();

  /// Fetches all pickup requests from the backend API.
  Future<List<Pickup>> fetchPickups() async {
    final uri = Uri.parse('$baseUrl/pickups');
    try {
      final response = await _client.get(
        uri,
        headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
      ).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final Map<String, dynamic> jsonResponse = jsonDecode(response.body);
        final dynamic dataList = jsonResponse['data'];

        if (dataList is List) {
          return dataList
              .map((item) => Pickup.fromJson(item as Map<String, dynamic>))
              .toList();
        }
      } else {
        debugPrint('Failed to fetch pickups. Server returned HTTP ${response.statusCode}');
      }
    } catch (e) {
      debugPrint('Error fetching pickups from backend: $e');
    }
    return [];
  }

  /// Fetches a single pickup request by ID.
  Future<Pickup?> fetchPickupById(String id) async {
    final uri = Uri.parse('$baseUrl/pickups/$id');
    try {
      final response = await _client.get(uri).timeout(const Duration(seconds: 8));
      if (response.statusCode == 200) {
        final Map<String, dynamic> jsonResponse = jsonDecode(response.body);
        if (jsonResponse['data'] != null) {
          return Pickup.fromJson(jsonResponse['data'] as Map<String, dynamic>);
        }
      }
    } catch (e) {
      debugPrint('Error fetching pickup $id: $e');
    }
    return null;
  }

  /// Schedules / Creates a new pickup request in the backend.
  Future<Pickup?> createPickup(Pickup pickup) async {
    final uri = Uri.parse('$baseUrl/pickups');
    try {
      final response = await _client.post(
        uri,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode(pickup.toApiJson()),
      ).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200 || response.statusCode == 201) {
        final Map<String, dynamic> jsonResponse = jsonDecode(response.body);
        if (jsonResponse['data'] != null) {
          return Pickup.fromJson(jsonResponse['data'] as Map<String, dynamic>);
        }
      }
    } catch (e) {
      debugPrint('Error creating pickup in backend: $e');
    }
    return null;
  }

  /// Completes a pickup with actual recorded weight and payout rate.
  Future<bool> completePickup(String id, double actualWeight, {double pricePerKg = 15.0}) async {
    final uri = Uri.parse('$baseUrl/pickups/$id/complete?actualWeight=$actualWeight&pricePerKg=$pricePerKg');
    try {
      final response = await _client.patch(uri).timeout(const Duration(seconds: 8));
      return response.statusCode == 200;
    } catch (e) {
      debugPrint('Error completing pickup $id in backend: $e');
      return false;
    }
  }

  /// Cancels a pickup request in the backend.
  Future<bool> cancelPickup(String id) async {
    final uri = Uri.parse('$baseUrl/pickups/$id/cancel');
    try {
      final response = await _client.post(uri).timeout(const Duration(seconds: 8));
      return response.statusCode == 200;
    } catch (e) {
      debugPrint('Error cancelling pickup $id in backend: $e');
      return false;
    }
  }

  /// Submits a partner collection driver application to the backend.
  Future<Map<String, dynamic>?> submitPartnerApplication(Map<String, dynamic> data) async {
    final uri = Uri.parse('$baseUrl/partner-applications');
    try {
      final cleanAddress = (data['address'] != null && (data['address'] as String).trim().isNotEmpty)
          ? (data['address'] as String).trim()
          : [data['area'], data['city'], data['state']].where((s) => s != null && (s as String).trim().isNotEmpty).join(', ');

      final businessMap = {
        'vehicleType': data['vehicleType'] ?? '',
        'vehicleModel': data['vehicleModel'] ?? '',
        'payloadCapacity': data['payloadCapacity'] ?? '',
        'gender': data['gender'] ?? '',
        'pincode': data['pincode'] ?? '',
        'area': data['area'] ?? '',
        'city': data['city'] ?? '',
        'zone': data['zone'] ?? '',
      };

      final response = await _client.post(
        uri,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'fullName': data['fullName'] ?? 'Partner',
          'mobileNumber': data['mobileNumber'] ?? '',
          'email': data['email'] ?? '',
          'city': data['city'] ?? '',
          'area': data['area'] ?? '',
          'zone': data['zone'] ?? '',
          'state': data['state'] ?? 'Tamil Nadu',
          'address': cleanAddress.isEmpty ? 'Registered Address' : cleanAddress,
          'dateOfBirth': data['dateOfBirth'] ?? '',
          'aadhaarNumber': data['aadhaarNumber'] ?? '',
          'aadhaarUrl': data['aadhaarUrl'] ?? '',
          'licenseNumber': data['licenseNumber'] ?? '',
          'licenseUrl': data['licenseUrl'] ?? '',
          'photoUrl': data['photoUrl'] ?? '',
          'rcUrl': data['rcUrl'] ?? '',
          'vehicleNumber': data['vehicleNumber'] ?? '',
          'partnershipType': data['partnershipType'] ?? 'COLLECTION_PARTNER',
          'businessDetails': jsonEncode(businessMap),
          'password': data['password'] ?? '',
          'source': 'MOBILE_APP',
          'status': 'PENDING',
        }),
      ).timeout(const Duration(seconds: 15));

      if (response.statusCode == 200 || response.statusCode == 201) {
        final Map<String, dynamic> jsonResponse = jsonDecode(response.body);
        if (jsonResponse['data'] != null) {
          return jsonResponse['data'] as Map<String, dynamic>;
        }
      }
    } catch (e) {
      debugPrint('Error submitting partner application: $e');
    }
    return null;
  }

  /// Uploads an image file to backend storage (Aadhaar, License, etc.)
  Future<String?> uploadImage({required Uint8List bytes, required String filename}) async {
    try {
      final uri = Uri.parse('$baseUrl/upload/image');
      final request = http.MultipartRequest('POST', uri);

      String subType = 'jpeg';
      final lowerName = filename.toLowerCase();
      if (lowerName.endsWith('.png')) {
        subType = 'png';
      } else if (lowerName.endsWith('.webp')) {
        subType = 'webp';
      } else if (lowerName.endsWith('.gif')) {
        subType = 'gif';
      } else if (lowerName.endsWith('.bmp')) {
        subType = 'bmp';
      }

      String safeFilename = filename.trim().isEmpty ? 'upload.jpg' : filename.trim();
      if (!safeFilename.contains('.')) {
        safeFilename = '$safeFilename.$subType';
      }

      final multipartFile = http.MultipartFile.fromBytes(
        'file',
        bytes,
        filename: safeFilename,
        contentType: MediaType('image', subType),
      );
      request.files.add(multipartFile);
      final streamedResponse = await _client.send(request).timeout(const Duration(seconds: 20));
      final response = await http.Response.fromStream(streamedResponse);

      if (response.statusCode == 200 || response.statusCode == 201) {
        final dynamic jsonResponse = jsonDecode(response.body);
        if (jsonResponse is Map && jsonResponse['data'] != null) {
          return jsonResponse['data'].toString();
        }
      } else {
        debugPrint('Failed to upload image. HTTP ${response.statusCode}: ${response.body}');
      }
    } catch (e) {
      debugPrint('Error uploading image to backend: $e');
    }
    return null;
  }

  /// Fetches service areas defined by admin in the Admin Dashboard.
  Future<List<Map<String, dynamic>>> fetchServiceAreas() async {
    final uri = Uri.parse('$baseUrl/service-areas');
    try {
      final response = await _client.get(
        uri,
        headers: {'Accept': 'application/json'},
      ).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final Map<String, dynamic> jsonResponse = jsonDecode(response.body);
        final dynamic dataList = jsonResponse['data'];
        if (dataList is List) {
          return dataList.map((e) => Map<String, dynamic>.from(e as Map)).toList();
        }
      }
    } catch (e) {
      debugPrint('Error fetching service areas from backend: $e');
    }
    return [];
  }

  /// Partner login using Mobile Number or Email + Password.
  Future<Map<String, dynamic>> partnerLogin(String identifier, String password) async {
    final uri = Uri.parse('$baseUrl/partner-applications/login');
    try {
      final response = await _client.post(
        uri,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'identifier': identifier.trim(),
          'password': password.trim(),
        }),
      ).timeout(const Duration(seconds: 10));

      final dynamic body = jsonDecode(response.body);
      if (response.statusCode == 200 && body is Map && body['data'] != null) {
        return {
          'success': true,
          'data': body['data'],
          'message': body['message'] ?? 'Login successful',
        };
      } else if (body is Map && body['message'] != null) {
        return {
          'success': false,
          'message': body['message'].toString(),
        };
      }
      return {
        'success': false,
        'message': 'Login failed. Status: ${response.statusCode}',
      };
    } catch (e) {
      debugPrint('Error during partner login: $e');
      return {
        'success': false,
        'message': 'Server unreachable. Please check backend connection.',
      };
    }
  }

  /// Updates status of a partner application (e.g. APPROVED by admin).
  Future<bool> updatePartnerApplicationStatus(String id, String status) async {
    final uri = Uri.parse('$baseUrl/partner-applications/$id/status?status=${status.toUpperCase()}');
    try {
      final response = await _client.patch(uri).timeout(const Duration(seconds: 8));
      return response.statusCode == 200;
    } catch (e) {
      debugPrint('Error updating partner application status: $e');
      return false;
    }
  }

  /// Fetches a partner application record by ID from the backend.
  Future<Map<String, dynamic>?> fetchPartnerApplicationById(String id) async {
    final uri = Uri.parse('$baseUrl/partner-applications/$id');
    try {
      final response = await _client.get(uri).timeout(const Duration(seconds: 5));
      if (response.statusCode == 200) {
        final Map<String, dynamic> jsonResponse = jsonDecode(response.body);
        if (jsonResponse['data'] != null) {
          return jsonResponse['data'] as Map<String, dynamic>;
        }
      }
    } catch (e) {
      debugPrint('Error fetching partner application status: $e');
    }
    return null;
  }

  /// Fetches a partner application record by mobile number or email from the backend.
  Future<Map<String, dynamic>?> fetchPartnerApplicationByIdentifier(String identifier) async {
    final uri = Uri.parse('$baseUrl/partner-applications/by-identifier/${Uri.encodeComponent(identifier.trim())}');
    try {
      final response = await _client.get(uri).timeout(const Duration(seconds: 5));
      if (response.statusCode == 200) {
        final Map<String, dynamic> jsonResponse = jsonDecode(response.body);
        if (jsonResponse['data'] != null) {
          return jsonResponse['data'] as Map<String, dynamic>;
        }
      } else if (response.statusCode == 404) {
        return {'notFound': true};
      }
    } catch (e) {
      debugPrint('Error partner application by identifier: $e');
      return {'connectionError': true};
    }
    return null;
  }

  /// Backward-compatible mobile check
  Future<Map<String, dynamic>?> fetchPartnerApplicationByMobile(String mobileNumber) =>
      fetchPartnerApplicationByIdentifier(mobileNumber);

  /// Updates partner application/profile details in the backend.
  Future<bool> updatePartnerProfile(String id, Map<String, dynamic> updates) async {
    final uri = Uri.parse('$baseUrl/partner-applications/${Uri.encodeComponent(id.trim())}');
    try {
      final response = await _client.put(
        uri,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode(updates),
      ).timeout(const Duration(seconds: 8));

      return response.statusCode == 200;
    } catch (e) {
      debugPrint('Error updating partner profile in backend: $e');
      return false;
    }
  }
}
