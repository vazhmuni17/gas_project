import 'package:flutter/material.dart';
import '../../widgets/app_bar.dart';

class NotificationSettingsScreen extends StatelessWidget {
  const NotificationSettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'Notification Settings'),
      body: ListView(
        children: const [
          SwitchListTile(value: true, onChanged: null, title: Text('Order Status Updates')),
          SwitchListTile(value: true, onChanged: null, title: Text('Pickup Reminders')),
          SwitchListTile(value: false, onChanged: null, title: Text('Promotional Offers')),
        ],
      ),
    );
  }
}
