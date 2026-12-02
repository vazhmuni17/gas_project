import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'routes.dart';
import 'theme.dart';

import '../providers/auth_provider.dart';
import '../providers/home_provider.dart';
import '../providers/cylinder_provider.dart';
import '../providers/booking_provider.dart';
import '../providers/pickup_provider.dart';
import '../providers/plastic_provider.dart';
import '../providers/connection_provider.dart';
import '../providers/profile_provider.dart';
import '../providers/notification_provider.dart';

import '../screens/splash/splash_screen.dart';
import '../screens/onboarding/onboarding_screen.dart';
import '../screens/auth/login_screen.dart';
import '../screens/auth/signup_screen.dart';
import '../screens/auth/forgot_password_screen.dart';
import '../screens/auth/reset_password_screen.dart';
import '../screens/home/home_screen.dart';
import '../screens/cylinders/cylinder_list_screen.dart';
import '../screens/cylinders/cylinder_details_screen.dart';
import '../screens/cylinders/book_cylinder_screen.dart';
import '../screens/connection/new_connection_screen.dart';
import '../screens/connection/connection_type_screen.dart';
import '../screens/connection/connection_form_screen.dart';
import '../screens/connection/connection_success_screen.dart';
import '../screens/plastic/pp_screen.dart';
import '../screens/plastic/pp_orders_screen.dart';
import '../screens/plastic/plastic_pickup_screen.dart';
import '../screens/plastic/pickup_success_screen.dart';
import '../screens/bookings/bookings_screen.dart';
import '../screens/bookings/booking_details_screen.dart';
import '../screens/bookings/track_booking_screen.dart';
import '../screens/offers/offers_screen.dart';
import '../screens/offers/offer_details_screen.dart';
import '../screens/complaints/complaints_screen.dart';
import '../screens/complaints/create_complaint_screen.dart';
import '../screens/complaints/complaint_details_screen.dart';
import '../screens/profile/profile_screen.dart';
import '../screens/profile/edit_profile_screen.dart';
import '../screens/profile/addresses_screen.dart';
import '../screens/profile/payment_methods_screen.dart';
import '../screens/profile/notification_settings_screen.dart';
import '../screens/profile/change_password_screen.dart';
import '../screens/more/more_screen.dart';
import '../screens/more/help_faq_screen.dart';
import '../screens/more/contact_us_screen.dart';
import '../screens/more/about_us_screen.dart';
import '../screens/more/terms_screen.dart';
import '../screens/reviews/reviews_screen.dart';
import '../screens/service_areas/service_areas_screen.dart';
import '../screens/payment/payment_portal_screen.dart';
import '../screens/notifications/notifications_screen.dart';
import '../screens/cart/cart_screen.dart';

class AazhyorinEcoFuelApp extends StatelessWidget {
  const AazhyorinEcoFuelApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()..checkAuthStatus()),
        ChangeNotifierProvider(create: (_) => HomeProvider()),
        ChangeNotifierProvider(create: (_) => NotificationProvider()..init()),
        ChangeNotifierProvider(create: (_) => CylinderProvider()),
        ChangeNotifierProvider(create: (_) => BookingProvider()),
        ChangeNotifierProvider(create: (_) => PickupProvider()),
        ChangeNotifierProvider(create: (_) => PlasticProvider()),
        ChangeNotifierProvider(create: (_) => ConnectionProvider()),
        ChangeNotifierProvider(create: (_) => ProfileProvider()),
      ],
      child: MaterialApp(
        navigatorKey: AppRoutes.navigatorKey,
        title: 'Aazhyorin EcoFuel',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.lightTheme,
        initialRoute: AppRoutes.splash,
        routes: {
          AppRoutes.splash: (context) => const SplashScreen(),
          AppRoutes.onboarding: (context) => const OnboardingScreen(),
          AppRoutes.login: (context) => const LoginScreen(),
          AppRoutes.signup: (context) => const SignupScreen(),
          AppRoutes.forgotPassword: (context) => const ForgotPasswordScreen(),
          AppRoutes.resetPassword: (context) => const ResetPasswordScreen(),
          AppRoutes.home: (context) => const HomeScreen(),
          AppRoutes.cylinderList: (context) => const CylinderListScreen(),
          AppRoutes.cylinderDetails: (context) => const CylinderDetailsScreen(),
          AppRoutes.bookCylinder: (context) => const BookCylinderScreen(),
          AppRoutes.newConnection: (context) => const NewConnectionScreen(),
          AppRoutes.connectionType: (context) => const ConnectionTypeScreen(),
          AppRoutes.connectionForm: (context) => const ConnectionFormScreen(),
          AppRoutes.connectionSuccess: (context) => const ConnectionSuccessScreen(),
          AppRoutes.pp: (context) => const PPScreen(),
          AppRoutes.ppOrders: (context) => const PPOrdersScreen(),
          AppRoutes.plasticPickup: (context) => const PlasticPickupScreen(),
          AppRoutes.pickupSuccess: (context) => const PickupSuccessScreen(),
          AppRoutes.bookings: (context) => const BookingsScreen(),
          AppRoutes.bookingDetails: (context) => const BookingDetailsScreen(),
          AppRoutes.trackBooking: (context) => const TrackBookingScreen(),
          AppRoutes.offers: (context) => const OffersScreen(),
          AppRoutes.offerDetails: (context) => const OfferDetailsScreen(),
          AppRoutes.complaints: (context) => const ComplaintsScreen(),
          AppRoutes.createComplaint: (context) => const CreateComplaintScreen(),
          AppRoutes.complaintDetails: (context) => const ComplaintDetailsScreen(),
          AppRoutes.profile: (context) => const ProfileScreen(),
          AppRoutes.editProfile: (context) => const EditProfileScreen(),
          AppRoutes.addresses: (context) => const AddressesScreen(),
          AppRoutes.paymentMethods: (context) => const PaymentMethodsScreen(),
          AppRoutes.notificationSettings: (context) => const NotificationSettingsScreen(),
          AppRoutes.changePassword: (context) => const ChangePasswordScreen(),
          AppRoutes.more: (context) => const MoreScreen(),
          AppRoutes.helpFaq: (context) => const HelpFaqScreen(),
          AppRoutes.contactUs: (context) => const ContactUsScreen(),
          AppRoutes.aboutUs: (context) => const AboutUsScreen(),
          AppRoutes.terms: (context) => const TermsScreen(),
          AppRoutes.reviews: (context) => const ReviewsScreen(),
          AppRoutes.serviceAreas: (context) => const ServiceAreasScreen(),
          AppRoutes.paymentPortal: (context) => const PaymentPortalScreen(),
          AppRoutes.notifications: (context) => const NotificationsScreen(),
          AppRoutes.cart: (context) => const CartScreen(),
        },
      ),
    );
  }
}
