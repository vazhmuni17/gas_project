import 'package:flutter/material.dart';
import '../../widgets/app_bar.dart';

class BookingDetailsScreen extends StatelessWidget {
  const BookingDetailsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      appBar: CustomAppBar(title: 'Booking Details'),
      body: Center(child: Text('Booking Details')),
    );
  }
}
