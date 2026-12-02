import 'package:flutter/material.dart';

class AppRoutes {
  AppRoutes._();

  static final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();

  static const String splash = '/';
  static const String onboarding = '/onboarding';
  static const String login = '/login';
  static const String signup = '/signup';
  static const String forgotPassword = '/forgot-password';
  static const String resetPassword = '/reset-password';
  static const String home = '/home';

  // Cylinders
  static const String cylinderList = '/cylinders';
  static const String cylinderDetails = '/cylinders/details';
  static const String bookCylinder = '/cylinders/book';

  // Connection
  static const String newConnection = '/connection/new';
  static const String connectionType = '/connection/type';
  static const String connectionForm = '/connection/form';
  static const String connectionSuccess = '/connection/success';

  // Plastic
  static const String pp = '/pp';
  static const String ppOrders = '/pp/orders';
  static const String plasticPickup = '/pp/pickup';
  static const String pickupSuccess = '/pp/pickup/success';

  // Bookings
  static const String bookings = '/bookings';
  static const String bookingDetails = '/bookings/details';
  static const String trackBooking = '/bookings/track';

  // Offers
  static const String offers = '/offers';
  static const String offerDetails = '/offers/details';

  // Complaints
  static const String complaints = '/complaints';
  static const String createComplaint = '/complaints/create';
  static const String complaintDetails = '/complaints/details';

  // Profile
  static const String profile = '/profile';
  static const String editProfile = '/profile/edit';
  static const String addresses = '/profile/addresses';
  static const String paymentMethods = '/profile/payment';
  static const String notificationSettings = '/profile/notifications';
  static const String changePassword = '/profile/change-password';

  // More
  static const String more = '/more';
  static const String helpFaq = '/more/help';
  static const String contactUs = '/more/contact';
  static const String aboutUs = '/more/about';
  static const String terms = '/more/terms';

  // New Additions
  static const String notifications = '/notifications';
  static const String cart = '/cart';
  static const String reviews = '/reviews';
  static const String serviceAreas = '/service-areas';
  static const String paymentPortal = '/payment-portal';
}
