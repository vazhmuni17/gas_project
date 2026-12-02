import 'package:dio/dio.dart';
import '../core/network/api_client.dart';

class ApiService {
  final ApiClient _client = ApiClient();

  // Authentication
  Future<Response> login(String usernameOrEmail, String password) async {
    return await _client.post('/auth/login', data: {
      'usernameOrEmail': usernameOrEmail,
      'email': usernameOrEmail,
      'password': password,
    });
  }

  Future<Response> register(Map<String, dynamic> data) async {
    // Public user registration uses AuthController, not the protected /customers API.
    return await _client.post('/auth/register', data: data);
  }

  Future<Response> registerCustomer(Map<String, dynamic> data) async {
    return await _client.post('/customers', data: data);
  }

  Future<Response> getCurrentUser() async {
    return await _client.get('/auth/me');
  }

  // Cylinders & Refills
  Future<Response> getCylinders() async {
    return await _client.get('/cylinders');
  }

  Future<Response> createBooking(Map<String, dynamic> data) async {
    return await _client.post('/cylinder-bookings', data: data);
  }

  Future<Response> bookCylinder(Map<String, dynamic> data) async {
    return await _client.post('/cylinder-bookings', data: data);
  }

  Future<Response> getAllBookings({String? customerId}) async {
    return await _client.get('/cylinder-bookings', queryParameters: {
      if (customerId != null && customerId.isNotEmpty) 'customerId': customerId,
    });
  }

  Future<Response> getBookingsForCustomer(String customerId) async {
    return await _client.get('/cylinder-bookings/customer/$customerId');
  }

  Future<Response> updateCylinderBookingPayment(
    String idOrBookingNumber, {
    String paymentStatus = 'PAID',
    String? paymentMode,
    String? paymentReference,
  }) async {
    final query = <String, dynamic>{'paymentStatus': paymentStatus};
    if (paymentMode != null) query['paymentMode'] = paymentMode;
    if (paymentReference != null) query['paymentReference'] = paymentReference;
    return await _client.patch(
      '/cylinder-bookings/$idOrBookingNumber/pay',
      queryParameters: query,
    );
  }

  // Plastic Pickup
  Future<Response> createPickup(Map<String, dynamic> data) async {
    return await _client.post('/pickups', data: data);
  }

  Future<Response> getAllPickups({String? customerId}) async {
    return await _client.get('/pickups', queryParameters: {
      if (customerId != null && customerId.isNotEmpty) 'customerId': customerId,
    });
  }

  Future<Response> getPickupsForCustomer(String customerId) async {
    return await _client.get('/pickups/customer/$customerId');
  }

  // Connections
  Future<Response> registerConnection(Map<String, dynamic> data) async {
    return await _client.post('/connections', data: data);
  }

  Future<Response> getAllConnections() async {
    return await _client.get('/connections');
  }

  // Payments & Invoices
  Future<Response> createTransaction(Map<String, dynamic> data) async {
    return await _client.post('/transactions', data: data);
  }

  Future<Response> getInvoices() async {
    return await _client.get('/invoices');
  }

  // Offers
  Future<Response> getOffers() async {
    return await _client.get('/offers');
  }

  Future<Response> getPublicPromotions() async {
    return await _client.get('/cms/promotions');
  }

  Future<Response> getOnboardingSlides() async {
    return await _client.get('/cms/onboarding');
  }

  Future<Response> getAppBranding() async {
    return await _client.get('/cms/app-branding');
  }

  // Reviews
  Future<Response> submitReview(Map<String, dynamic> data) async {
    return await _client.post('/reviews', data: data);
  }

  Future<Response> getPublicReviews() async {
    return await _client.get('/reviews');
  }

  // Service Areas
  Future<Response> getServiceAreas() async {
    return await _client.get('/service-areas');
  }

  // Complaints & Support
  Future<Response> getComplaints({String? customerId}) async {
    try {
      return await _client.get('/support-tickets', queryParameters: {
        if (customerId != null && customerId.isNotEmpty) 'customerId': customerId,
      });
    } catch (_) {
      return await _client.get('/complaints', queryParameters: {
        if (customerId != null && customerId.isNotEmpty) 'customerId': customerId,
      });
    }
  }

  Future<Response> submitComplaint(Map<String, dynamic> data) async {
    try {
      return await _client.post('/support-tickets', data: data);
    } catch (_) {
      return await _client.post('/complaints', data: data);
    }
  }

  // Notifications
  Future<Response> getNotifications() async {
    return await _client.get('/notifications');
  }

  Future<Response> createNotification(Map<String, dynamic> data) async {
    return await _client.post('/notifications', data: data);
  }

  Future<Response> markNotificationRead(String id) async {
    return await _client.patch('/notifications/$id/read');
  }

  Future<Response> markAllNotificationsRead() async {
    return await _client.patch('/notifications/read-all');
  }

  Future<Response> deleteNotification(String id) async {
    return await _client.delete('/notifications/$id');
  }

  Future<Response> clearNotifications() async {
    return await _client.delete('/notifications/clear');
  }
}
