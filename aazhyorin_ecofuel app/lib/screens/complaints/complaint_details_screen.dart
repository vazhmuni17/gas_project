import 'package:flutter/material.dart';
import '../../widgets/app_bar.dart';

class ComplaintDetailsScreen extends StatelessWidget {
  const ComplaintDetailsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      appBar: CustomAppBar(title: 'Complaint Details'),
      body: Center(child: Text('Complaint Details')),
    );
  }
}
