import 'package:flutter/material.dart';
import '../../widgets/app_bar.dart';

class TrackBookingScreen extends StatelessWidget {
  const TrackBookingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      appBar: CustomAppBar(title: 'Track Order'),
      body: Center(child: Text('Track Booking')),
    );
  }
}
