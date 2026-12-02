import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../app/routes.dart';
import '../core/constants/app_colors.dart';
import '../models/plastic_order_model.dart';
import '../utils/receipt_helper.dart';
import 'status_badge.dart';

class PickupCard extends StatelessWidget {
  final PlasticOrderModel order;
  final VoidCallback? onTap;

  const PickupCard({
    super.key,
    required this.order,
    this.onTap,
  });

  void _showReceiptModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Container(
        padding: const EdgeInsets.all(24),
        decoration: const BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.grey.shade300,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'PICKUP RECEIPT',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w900,
                    color: AppColors.primaryDark,
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close, size: 20),
                  onPressed: () => Navigator.pop(ctx),
                ),
              ],
            ),
            const Divider(),
            const SizedBox(height: 8),
            _buildReceiptRow('Pickup ID', order.id),
            _buildReceiptRow('Service Type', 'Plastic Waste Pickup'),
            _buildReceiptRow('Plastic Type', order.plasticType),
            _buildReceiptRow('Est. Weight', '${order.weight.toStringAsFixed(1)} Kg'),
            _buildReceiptRow('Est. Incentive', '₹ ${order.incentive.toStringAsFixed(0)}'),
            _buildReceiptRow('Pickup Date', DateFormat('dd MMM yyyy').format(order.pickupDate)),
            _buildReceiptRow('Status', order.status.toUpperCase()),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton.icon(
                onPressed: () async {
                  final fileName = 'Receipt-${order.id}.txt';
                  final text = '''
========================================
    AAZHYORIN CLEANTECH PVT. LTD.
         PICKUP RECEIPT
========================================
Pickup ID:         ${order.id}
Service:           Plastic Waste Pickup
Plastic Category:  ${order.plasticType}
Weight:            ${order.weight.toStringAsFixed(1)} Kg
Est. Incentive:    ₹${order.incentive.toStringAsFixed(0)}
Pickup Date:       ${DateFormat('dd MMM yyyy').format(order.pickupDate)}
Status:            ${order.status.toUpperCase()}
========================================
Thank you for contributing to green recycling!
''';
                  Navigator.pop(ctx);
                  await ReceiptHelper.saveAndShareReceipt(
                    context: context,
                    fileName: fileName,
                    receiptContent: text,
                  );
                },
                icon: const Icon(Icons.download, size: 18),
                label: const Text('DOWNLOAD RECEIPT'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  foregroundColor: AppColors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildReceiptRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 13, color: AppColors.textSecondary)),
          Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isCanCancel = order.status.toLowerCase() == 'scheduled' || order.status.toLowerCase() == 'pending';

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.divider),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.04),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header: ID + Status Badges
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  order.id,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w800,
                    color: AppColors.textPrimary,
                  ),
                ),
              ),
              const SizedBox(width: 6),
              Row(
                children: [
                  StatusBadge(status: order.status),
                  const SizedBox(width: 6),
                  const StatusBadge(status: 'Pending'),
                ],
              ),
            ],
          ),
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 12),
            child: Divider(height: 1),
          ),
          _buildInfoRow('Plastic Type', order.plasticType),
          const SizedBox(height: 8),
          _buildInfoRow('Weight', '${order.weight.toStringAsFixed(1)} Kg'),
          const SizedBox(height: 8),
          _buildInfoRow('Est. Incentive', '₹ ${order.incentive.toStringAsFixed(0)}'),
          const SizedBox(height: 8),
          _buildInfoRow('Pickup Date', DateFormat('dd MMM yyyy').format(order.pickupDate)),
          const SizedBox(height: 12),

          // Actions Bar (Cancel Pickup | Report Issue | Receipt)
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                if (isCanCancel) ...[
                  OutlinedButton.icon(
                    onPressed: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text('Cancellation request submitted for pickup ${order.id}'),
                          backgroundColor: Colors.red,
                        ),
                      );
                    },
                    icon: const Icon(Icons.cancel_outlined, size: 14, color: Colors.red),
                    label: const Text('CANCEL PICKUP', style: TextStyle(color: Colors.red, fontSize: 11, fontWeight: FontWeight.w800)),
                    style: OutlinedButton.styleFrom(
                      side: const BorderSide(color: Colors.red),
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      minimumSize: const Size(0, 32),
                    ),
                  ),
                  const SizedBox(width: 8),
                ],
                OutlinedButton.icon(
                  onPressed: () {
                    Navigator.pushNamed(
                      context,
                      AppRoutes.createComplaint,
                      arguments: {
                        'subject': 'Issue with Pickup ${order.id}',
                        'details': 'Need assistance with plastic pickup ID: ${order.id} (${order.plasticType}).',
                      },
                    );
                  },
                  icon: const Icon(Icons.report_problem_outlined, size: 14, color: Color(0xFFE53935)),
                  label: const Text('REPORT ISSUE', style: TextStyle(color: Color(0xFFE53935), fontSize: 11, fontWeight: FontWeight.w800)),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: Color(0xFFE53935)),
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    minimumSize: const Size(0, 32),
                  ),
                ),
                const SizedBox(width: 8),
                OutlinedButton.icon(
                  onPressed: () => _showReceiptModal(context),
                  icon: const Icon(Icons.receipt_long, size: 14, color: AppColors.primaryDark),
                  label: const Text('RECEIPT', style: TextStyle(color: AppColors.primaryDark, fontSize: 11, fontWeight: FontWeight.w800)),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: AppColors.primaryDark),
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    minimumSize: const Size(0, 32),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: const TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w500,
            color: AppColors.textSecondary,
          ),
        ),
        Expanded(
          child: Text(
            value,
            textAlign: TextAlign.right,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: AppColors.textPrimary,
            ),
          ),
        ),
      ],
    );
  }
}
