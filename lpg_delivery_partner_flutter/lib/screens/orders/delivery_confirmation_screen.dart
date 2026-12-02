import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../services/device_actions.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import 'delivery_success_screen.dart';

class DeliveryConfirmationScreen extends StatefulWidget {
  const DeliveryConfirmationScreen({super.key, required this.orderId});

  final String orderId;

  @override
  State<DeliveryConfirmationScreen> createState() => _DeliveryConfirmationScreenState();
}

class _DeliveryConfirmationScreenState extends State<DeliveryConfirmationScreen> {
  final _checks = [false, false, false, false];
  final _receiverController = TextEditingController();
  final _remarksController = TextEditingController();
  bool _submitting = false;

  @override
  void dispose() {
    _receiverController.dispose();
    _remarksController.dispose();
    super.dispose();
  }

  Future<void> _complete() async {
    if (_checks.any((value) => !value)) {
      showAppMessage(context, 'Confirm every required delivery item first.');
      return;
    }
    setState(() => _submitting = true);
    final controller = AppScope.of(context);
    final updated = await controller.completeDelivery(
      widget.orderId,
      cylinderDelivered: _checks[1],
      emptyCylinderCollected: _checks[2],
      paymentCollected: _checks[3],
      receiverName: _receiverController.text,
      remarks: _remarksController.text,
    );
    if (!mounted) return;
    setState(() => _submitting = false);
    if (updated == null) {
      showAppMessage(
        context,
        controller.errorMessage ?? 'Could not complete delivery.',
      );
      return;
    }
    Navigator.of(context).pushReplacement(
      MaterialPageRoute<void>(builder: (_) => DeliverySuccessScreen(orderId: updated.id)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final order = AppScope.of(context).orderById(widget.orderId);
    if (order == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Delivery Confirmation')),
        body: const Center(child: Text('Order is no longer available.')),
      );
    }
    final labels = [
      'Customer identity is verified.',
      'I have delivered the cylinder.',
      'Empty cylinder has been collected.',
      order.paymentMode.isEmpty
          ? 'Payment status has been confirmed.'
          : 'Payment status has been confirmed (${order.paymentMode}).',
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('Delivery Confirmation')),
      body: SafeArea(
        top: false,
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 10, 20, 32),
          child: Column(
            children: [
              Container(
                padding: const EdgeInsets.all(17),
                decoration: BoxDecoration(color: AppColors.softGreen, borderRadius: BorderRadius.circular(18)),
                child: const Row(
                  children: [
                    IconBubble(icon: Icons.check_rounded, color: AppColors.green, size: 48),
                    SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Cylinder Verified', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
                          SizedBox(height: 3),
                          Text('Please complete the delivery confirmation.'),
                        ],
                      ),
                    ),
                    Icon(Icons.verified_user_rounded, color: AppColors.green, size: 34),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              AppCard(
                child: Column(
                  children: [
                    Row(
                      children: [
                        const IconBubble(icon: Icons.person_rounded, color: AppColors.red, size: 48),
                        const SizedBox(width: 13),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(order.customer, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w900)),
                              Text(order.phone, style: const TextStyle(color: AppColors.blue, fontWeight: FontWeight.w700)),
                            ],
                          ),
                        ),
                        IconButton.filledTonal(
                          onPressed: () => _call(order.phone),
                          icon: const Icon(Icons.call, color: AppColors.red),
                        ),
                      ],
                    ),
                    const SizedBox(height: 15),
                    InfoRow(icon: Icons.location_on, title: order.address, subtitle: order.landmark),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              AppCard(
                padding: EdgeInsets.zero,
                child: Column(
                  children: [
                    Padding(
                      padding: const EdgeInsets.all(17),
                      child: Row(
                        children: [
                          const Text('Order Details', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
                          const Spacer(),
                          Text('#${order.id}', style: const TextStyle(color: AppColors.red, fontWeight: FontWeight.w800)),
                        ],
                      ),
                    ),
                    const Divider(height: 1),
                    Padding(
                      padding: const EdgeInsets.all(17),
                      child: Row(
                        children: [
                          const CylinderTile(size: 72),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('LPG Cylinder', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
                                Text(
                                  [
                                    if (order.cylinderWeight.isNotEmpty)
                                      order.cylinderWeight,
                                    if (order.customerType.isNotEmpty)
                                      order.customerType,
                                  ].join(' • '),
                                ),
                                Text('Qty: ${order.quantity} Cylinder', style: const TextStyle(color: AppColors.muted)),
                              ],
                            ),
                          ),
                          MoneyText(order.amount, size: 19),
                        ],
                      ),
                    ),
                    const Divider(height: 1),
                    Padding(
                      padding: const EdgeInsets.all(17),
                      child: InfoRow(
                        icon: Icons.schedule,
                        color: AppColors.blue,
                        title: 'Scheduled Delivery Time',
                        trailing: Text(order.time, style: const TextStyle(color: AppColors.red, fontWeight: FontWeight.w800, fontSize: 12)),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              AppCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Confirm the following', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 12),
                    Container(
                      decoration: BoxDecoration(color: AppColors.softGreen.withValues(alpha: .7), borderRadius: BorderRadius.circular(14)),
                      child: Column(
                        children: [
                          for (var i = 0; i < labels.length; i++) ...[
                            CheckboxListTile(
                              value: _checks[i],
                              onChanged: (value) => setState(() => _checks[i] = value ?? false),
                              title: Text(labels[i], style: const TextStyle(fontSize: 13)),
                              controlAffinity: ListTileControlAffinity.leading,
                              activeColor: AppColors.green,
                              dense: true,
                              contentPadding: const EdgeInsets.symmetric(horizontal: 6),
                            ),
                            if (i != labels.length - 1) const Divider(height: 1),
                          ],
                        ],
                      ),
                    ),
                    const SizedBox(height: 15),
                    InfoRow(
                      icon: Icons.account_balance_wallet_rounded,
                      color: AppColors.green,
                      title: 'Payment Type',
                      trailing: Text(
                        order.paymentMode.isEmpty ? 'Not provided' : order.paymentMode,
                        style: const TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                    const Divider(height: 28),
                    InfoRow(
                      icon: Icons.payments_rounded,
                      color: AppColors.green,
                      title: 'Payment Collected',
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          MoneyText(order.amount, color: AppColors.green, size: 17),
                          const SizedBox(width: 5),
                          const Icon(Icons.check_circle_outline, color: AppColors.green, size: 18),
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),
                    const Align(
                      alignment: Alignment.centerLeft,
                      child: Text(
                        'Receiver Name (Optional)',
                        style: TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                    const SizedBox(height: 8),
                    TextField(
                      controller: _receiverController,
                      decoration: const InputDecoration(
                        hintText: 'Name of the person who received it',
                        prefixIcon: Icon(Icons.person_outline_rounded),
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _remarksController,
                      maxLines: 2,
                      decoration: const InputDecoration(
                        hintText: 'Delivery remarks (optional)',
                        prefixIcon: Icon(Icons.notes_rounded),
                      ),
                    ),
                    const SizedBox(height: 18),
                    FilledButton.icon(
                      onPressed: _submitting ? null : _complete,
                      icon: _submitting
                          ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                          : const Icon(Icons.check_circle_outline),
                      label: Text(_submitting ? 'Completing...' : 'Complete Delivery'),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _call(String phone) async {
    if (!await DeviceActions.call(phone) && mounted) {
      showAppMessage(context, 'No phone app is available on this device.');
    }
  }
}
