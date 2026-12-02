import 'package:flutter/material.dart';

import '../../core/app_theme.dart';
import '../../models/delivery_order.dart';
import '../../services/device_actions.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import 'cylinder_scan_screen.dart';

class ReachedCustomerScreen extends StatelessWidget {
  const ReachedCustomerScreen({super.key, required this.orderId});

  final String orderId;

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final order = controller.orderById(orderId);
    if (order == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Reached Customer')),
        body: const Center(child: Text('Order is no longer available.')),
      );
    }
    return Scaffold(
      appBar: AppBar(title: const Text('Reached Customer')),
      body: SafeArea(
        top: false,
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 10, 20, 30),
          child: Column(
            children: [
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: AppColors.softGreen,
                  borderRadius: BorderRadius.circular(18),
                ),
                child: const Row(
                  children: [
                    IconBubble(icon: Icons.check_rounded, color: AppColors.green, size: 50),
                    SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('You have reached the customer location', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w900)),
                          SizedBox(height: 4),
                          Text('Please confirm that you have reached the correct address.'),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              AppCard(
                child: Column(
                  children: [
                    Row(
                      children: [
                        const IconBubble(icon: Icons.person_rounded, color: AppColors.red, size: 54),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(order.customer, style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w900)),
                              const SizedBox(height: 4),
                              Text(order.phone, style: const TextStyle(color: AppColors.blue, fontWeight: FontWeight.w700)),
                            ],
                          ),
                        ),
                        IconButton.filledTonal(
                          onPressed: () => _call(context, order.phone),
                          icon: const Icon(Icons.call, color: AppColors.blue),
                        ),
                      ],
                    ),
                    const SizedBox(height: 18),
                    InfoRow(
                      icon: Icons.location_on,
                      title: order.address,
                      subtitle: order.landmark,
                      trailing: TextButton.icon(
                        onPressed: () => _openMap(context, order),
                        icon: const Icon(Icons.map_outlined, size: 18),
                        label: const Text('Map'),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              AppCard(
                padding: EdgeInsets.zero,
                child: Column(
                  children: [
                    Padding(
                      padding: const EdgeInsets.all(17),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Order Details', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
                          Text('#${order.id}', style: const TextStyle(color: AppColors.red, fontWeight: FontWeight.w800)),
                        ],
                      ),
                    ),
                    const Divider(height: 1),
                    Padding(
                      padding: const EdgeInsets.all(17),
                      child: Row(
                        children: [
                          const CylinderTile(size: 78),
                          const SizedBox(width: 15),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('LPG Cylinder', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                                Text(
                                  [
                                    if (order.cylinderWeight.isNotEmpty)
                                      order.cylinderWeight,
                                    if (order.customerType.isNotEmpty)
                                      order.customerType,
                                  ].join(' • '),
                                ),
                                const SizedBox(height: 6),
                                Text('Qty: ${order.quantity} Cylinder', style: const TextStyle(color: AppColors.muted)),
                              ],
                            ),
                          ),
                          MoneyText(order.amount, size: 20),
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
                        trailing: Text(order.time, style: const TextStyle(color: AppColors.blue, fontWeight: FontWeight.w800, fontSize: 12)),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              Container(
                height: 138,
                padding: const EdgeInsets.fromLTRB(18, 18, 4, 10),
                decoration: BoxDecoration(
                  color: AppColors.softBlue,
                  borderRadius: BorderRadius.circular(18),
                ),
                child: Row(
                  children: [
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Icon(Icons.info, color: AppColors.blue),
                              SizedBox(width: 8),
                              Text("What's next?", style: TextStyle(color: AppColors.blue, fontSize: 18, fontWeight: FontWeight.w900)),
                            ],
                          ),
                          SizedBox(height: 12),
                          Text('Confirm with the customer and proceed with the delivery.'),
                        ],
                      ),
                    ),
                    SizedBox(
                      width: 145,
                      child: Image(
                        image: AssetImage('assets/images/customer_handoff.png'),
                        fit: BoxFit.cover,
                        alignment: Alignment.center,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              FilledButton.icon(
                onPressed: controller.isOrderBusy(order.apiId)
                    ? null
                    : () async {
                        final updated = await controller.updateOrderStatus(
                          order.id,
                          DeliveryStatus.customerVerified,
                        );
                        if (!context.mounted) return;
                        if (updated == null) {
                          showAppMessage(
                            context,
                            controller.errorMessage ?? 'Could not verify customer.',
                          );
                          return;
                        }
                        Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) => CylinderScanScreen(orderId: updated.id),
                          ),
                        );
                      },
                style: FilledButton.styleFrom(backgroundColor: AppColors.green),
                icon: const Icon(Icons.check_circle_outline),
                label: const Text("Yes, I'm Here"),
              ),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: controller.isOrderBusy(order.apiId)
                    ? null
                    : () => _showWrongLocation(context, order.id),
                icon: const Icon(Icons.location_off_outlined),
                label: const Text('Not Here / Wrong Location'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _call(BuildContext context, String phone) async {
    if (!await DeviceActions.call(phone) && context.mounted) {
      showAppMessage(context, 'No phone app is available on this device.');
    }
  }

  Future<void> _openMap(BuildContext context, DeliveryOrder order) async {
    final opened = await DeviceActions.openMap(
      address: order.address,
      latitude: order.latitude,
      longitude: order.longitude,
    );
    if (!opened && context.mounted) {
      showAppMessage(context, 'No maps app is available on this device.');
    }
  }

  Future<void> _showWrongLocation(BuildContext context, String id) async {
    String reason = 'Customer unavailable';
    final noteController = TextEditingController();
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (context) => StatefulBuilder(
        builder: (context, setModalState) => Padding(
          padding: EdgeInsets.fromLTRB(20, 0, 20, 24 + MediaQuery.viewInsetsOf(context).bottom),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Unable to deliver?', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900)),
              const SizedBox(height: 8),
              const Text('Choose a reason and add a note for the support team.', style: TextStyle(color: AppColors.muted)),
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                initialValue: reason,
                items: const [
                  'Customer unavailable',
                  'Wrong address',
                  'Customer cancelled',
                  'Unable to contact customer',
                  'Other',
                ].map((item) => DropdownMenuItem(value: item, child: Text(item))).toList(),
                onChanged: (value) => setModalState(() => reason = value ?? reason),
              ),
              const SizedBox(height: 14),
              TextField(
                controller: noteController,
                maxLines: 3,
                decoration: const InputDecoration(hintText: 'Add delivery note'),
              ),
              const SizedBox(height: 16),
              FilledButton(
                onPressed: () async {
                  final controller = AppScope.of(context);
                  final updated = await controller.reportIssue(
                    id,
                    reason: reason,
                    note: noteController.text,
                  );
                  if (!context.mounted) return;
                  if (updated == null) {
                    showAppMessage(
                      context,
                      controller.errorMessage ?? 'Could not submit report.',
                    );
                    return;
                  }
                  Navigator.pop(context);
                  showAppMessage(context, 'Issue submitted to the backend.');
                },
                child: const Text('Submit Report'),
              ),
            ],
          ),
        ),
      ),
    );
    noteController.dispose();
  }
}
