import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../app/routes.dart';
import '../core/constants/app_colors.dart';
import '../models/booking_model.dart';
import '../utils/receipt_helper.dart';
import 'status_badge.dart';

class BookingCard extends StatelessWidget {
  final BookingModel booking;
  final VoidCallback? onTap;

  const BookingCard({
    super.key,
    required this.booking,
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
                  'BOOKING RECEIPT',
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
            _buildReceiptRow('Booking ID', booking.id),
            _buildReceiptRow('Service Type', 'Cylinder Refill'),
            _buildReceiptRow('Cylinder', booking.cylinderName),
            _buildReceiptRow('Quantity', '${booking.quantity} Cylinder'),
            _buildReceiptRow('Total Amount', '₹ ${booking.totalAmount.toInt()}'),
            _buildReceiptRow('Order Date', DateFormat('dd MMM yyyy').format(booking.orderDate)),
            _buildReceiptRow('Booking Status', booking.status.toUpperCase()),
            _buildReceiptRow('Payment Status', booking.paymentStatus.toUpperCase()),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton.icon(
                onPressed: () async {
                  final fileName = 'Receipt-${booking.id}.txt';
                  final text = '''
========================================
    AAZHYORIN CLEANTECH PVT. LTD.
        BOOKING RECEIPT
========================================
Booking ID:        ${booking.id}
Service:           Cylinder Refill
Cylinder:          ${booking.cylinderName}
Quantity:          ${booking.quantity}
Total Amount:      ₹${booking.totalAmount.toInt()}
Order Date:        ${DateFormat('dd MMM yyyy').format(booking.orderDate)}
Status:            ${booking.status.toUpperCase()}
Payment Status:    ${booking.paymentStatus.toUpperCase()}
========================================
Thank you for choosing Aazhyorin EcoFuel!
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
    final isPendingPay = booking.paymentStatus.toUpperCase() == 'PENDING';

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
          // Header: ID + Status + Payment Badge
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                booking.id,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w800,
                  color: AppColors.textPrimary,
                ),
              ),
              Row(
                children: [
                  StatusBadge(status: booking.status),
                  const SizedBox(width: 6),
                  StatusBadge(status: booking.paymentStatus),
                ],
              ),
            ],
          ),
          const SizedBox(height: 14),

          // Body
          Row(
            children: [
              Container(
                width: 56,
                height: 56,
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppColors.primarySurface,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Image.asset(
                  booking.imagePath ?? 'assets/images/cylinders/14.2kg.png',
                  fit: BoxFit.contain,
                  errorBuilder: (context, error, stackTrace) =>
                      const Icon(Icons.propane_tank, color: AppColors.primary, size: 28),
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      booking.cylinderName,
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w800,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Qty: ${booking.quantity} Cylinder',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '₹ ${booking.totalAmount.toInt()}',
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w900,
                        color: AppColors.primaryDark,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),

          const Padding(
            padding: EdgeInsets.symmetric(vertical: 12),
            child: Divider(height: 1),
          ),

          // Actions Bar (Report Issue | Receipt | Pay Now)
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                if (isPendingPay) ...[
                  ElevatedButton.icon(
                    onPressed: () {
                      Navigator.pushNamed(
                        context,
                        AppRoutes.paymentPortal,
                        arguments: {
                          'amount': booking.totalAmount,
                          'bookingId': booking.id,
                        },
                      );
                    },
                    icon: const Icon(Icons.payment, size: 14),
                    label: const Text('PAY NOW'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      foregroundColor: AppColors.white,
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      minimumSize: const Size(0, 32),
                      textStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800),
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
                        'subject': 'Issue with Booking ${booking.id}',
                        'details': 'Need assistance with cylinder refill booking ID: ${booking.id} (${booking.cylinderName}).',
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
}
