import 'package:url_launcher/url_launcher.dart';

class DeviceActions {
  DeviceActions._();

  static Future<bool> call(String phone) async {
    final value = phone.replaceAll(RegExp(r'[^0-9+]'), '');
    if (value.isEmpty) return false;
    return launchUrl(Uri(scheme: 'tel', path: value));
  }

  static Future<bool> openMap({
    required String address,
    double? latitude,
    double? longitude,
  }) {
    final query = latitude != null && longitude != null
        ? '$latitude,$longitude'
        : address.trim();
    if (query.isEmpty) return Future.value(false);
    return launchUrl(
      Uri.https(
        'www.google.com',
        '/maps/search/',
        {'api': '1', 'query': query},
      ),
      mode: LaunchMode.externalApplication,
    );
  }
}
