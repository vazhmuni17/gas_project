import 'package:flutter/material.dart';
import '../../widgets/app_bar.dart';

class OfferDetailsScreen extends StatelessWidget {
  const OfferDetailsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      appBar: CustomAppBar(title: 'Offer Details'),
      body: Center(child: Text('Offer Details')),
    );
  }
}
