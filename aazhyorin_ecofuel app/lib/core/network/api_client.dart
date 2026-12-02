import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

class ApiClient {
  /// Base API URL dynamically resolved based on platform:
  /// - Web: http://localhost:8082/api/v1
  /// - Mobile / Android: http://10.249.193.117:8082/api/v1 (Host PC Wi-Fi IP) or http://10.0.2.2:8082/api/v1 (Emulator)
  static String get baseUrl {
    if (kIsWeb) {
      return 'http://localhost:8082/api/v1';
    } else if (defaultTargetPlatform == TargetPlatform.android ||
        defaultTargetPlatform == TargetPlatform.iOS) {
      // Connect to Host PC IP over Wi-Fi / Local Network
      return 'http://10.249.193.117:8082/api/v1';
    } else {
      return 'http://localhost:8082/api/v1';
    }
  }

  late final Dio _dio;

  ApiClient() {
    _dio = Dio(BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 60),  // Increased: cylinders may contain large base64 images
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ));

    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final prefs = await SharedPreferences.getInstance();
        final token = prefs.getString('auth_token');
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
      onError: (error, handler) {
        if (error.response?.statusCode == 401) {
          // Handle unauthorized error (e.g., logout user)
        }
        return handler.next(error);
      },
    ));
  }

  Dio get dio => _dio;

  Future<Response> get(String path, {Map<String, dynamic>? queryParameters}) async {
    return await _dio.get(path, queryParameters: queryParameters);
  }

  Future<Response> post(String path, {dynamic data}) async {
    if (data is Map<String, dynamic>) {
      data = {'source': 'MOBILE_APP', ...data};
    }
    return await _dio.post(path, data: data);
  }

  Future<Response> put(String path, {dynamic data}) async {
    if (data is Map<String, dynamic>) {
      data = {'source': 'MOBILE_APP', ...data};
    }
    return await _dio.put(path, data: data);
  }

  Future<Response> patch(String path, {dynamic data, Map<String, dynamic>? queryParameters}) async {
    if (data is Map<String, dynamic>) {
      data = {'source': 'MOBILE_APP', ...data};
    }
    return await _dio.patch(path, data: data, queryParameters: queryParameters);
  }

  Future<Response> delete(String path) async {
    return await _dio.delete(path);
  }
}
