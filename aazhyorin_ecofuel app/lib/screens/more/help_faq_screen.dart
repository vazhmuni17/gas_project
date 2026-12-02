import 'package:flutter/material.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';

class HelpFaqScreen extends StatelessWidget {
  const HelpFaqScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final faqs = [
      {'q': 'How do I book an EcoFuel cylinder?', 'a': 'Select your cylinder size on the home screen or cylinder list, choose quantity, select address, and proceed to pay.'},
      {'q': 'How does plastic waste pickup work?', 'a': 'Schedule a pickup with your preferred date, time, and plastic type. Our team will collect it and credit your earnings.'},
      {'q': 'What documents are required for a new connection?', 'a': 'Aadhaar Card, Address Proof, and Identity Proof are required.'},
    ];

    return Scaffold(
      appBar: const CustomAppBar(title: 'Help & FAQ'),
      body: ListView.builder(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        itemCount: faqs.length,
        itemBuilder: (context, index) {
          return ExpansionTile(
            title: Text(faqs[index]['q']!, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: Text(faqs[index]['a']!, style: const TextStyle(color: Colors.black87, fontSize: 13)),
              ),
            ],
          );
        },
      ),
    );
  }
}
