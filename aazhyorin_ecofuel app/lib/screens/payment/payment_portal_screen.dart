import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../core/network/api_client.dart';
import '../../providers/auth_provider.dart';
import '../../services/api_service.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/primary_button.dart';
import '../../services/app_notification_service.dart';

// ---------------------------------------------------------------------------
// Data models that mirror invoices.ts / payment-portal.tsx
// ---------------------------------------------------------------------------

class _Invoice {
  final String invoiceNumber;
  final String orderNumber;
  final String invoiceDate;
  final String dueDate;
  final String itemName;
  final double totalAmount;
  final double paidAmount;
  final double outstandingAmount;
  final double cgstAmount;
  final double sgstAmount;
  final String paymentStatus; // Pending | Paid | Overdue | Refunded
  final String? paidVia;
  final String customerName;
  final String customerId;
  final String? rawBookingId;

  _Invoice({
    required this.invoiceNumber,
    required this.orderNumber,
    required this.invoiceDate,
    required this.dueDate,
    required this.itemName,
    required this.totalAmount,
    required this.paidAmount,
    required this.outstandingAmount,
    required this.cgstAmount,
    required this.sgstAmount,
    required this.paymentStatus,
    required this.customerName,
    required this.customerId,
    this.rawBookingId,
    this.paidVia,
  });
}

class _Transaction {
  final String transactionId;
  final String invoiceNumber;
  final String orderNumber;
  final double amount;
  final String paymentMethod;
  final String transactionDate;
  final String status;

  _Transaction({
    required this.transactionId,
    required this.invoiceNumber,
    required this.orderNumber,
    required this.amount,
    required this.paymentMethod,
    required this.transactionDate,
    required this.status,
  });
}

// ---------------------------------------------------------------------------
// Invoice generation helper – mirrors invoices.ts logic exactly
// ---------------------------------------------------------------------------

_Invoice _invoiceFromBooking(Map<String, dynamic> booking, String userName) {
  final bookingId = booking['bookingId']?.toString() ??
      booking['id']?.toString() ??
      booking['bookingNumber']?.toString() ??
      'BK-UNKNOWN';
  final cylinderType =
      (booking['cylinderType'] ?? booking['cylinderSize'] ?? '14.2')
          .toString()
          .toLowerCase();
  final paymentStatus =
      (booking['paymentStatus'] ?? 'Pending').toString();
  final quantity = (booking['quantity'] ?? 1) as int;

  double retailPrice = 1499.0;
  String productName = 'EcoFuel Standard Cylinder Refill (14.2 KG)';
  if (cylinderType.contains('5')) {
    retailPrice = 599.0;
    productName = 'EcoFuel Light Cylinder Refill (5 KG)';
  } else if (cylinderType.contains('19')) {
    retailPrice = 1899.0;
    productName = 'EcoFuel Commercial Cylinder Refill (19 KG)';
  }

  // Back-calculate GST: Base * 1.18 = Retail
  const gstRate = 18.0;
  final basePrice = retailPrice / (1 + gstRate / 100);
  final taxable = basePrice * quantity;
  final cgst = double.parse((taxable * 0.09).toStringAsFixed(2));
  final sgst = double.parse((taxable * 0.09).toStringAsFixed(2));
  final deliveryCharges = retailPrice >= 1499 ? 0.0 : 50.0;
  final total = double.parse(
      (taxable + cgst + sgst + deliveryCharges).toStringAsFixed(2));

  final isPaid = paymentStatus.toUpperCase() == 'PAID' || paymentStatus.toUpperCase() == 'COMPLETED';
  final isRefunded = paymentStatus.toUpperCase() == 'REFUNDED';
  final paid = (isPaid || isRefunded) ? total : 0.0;
  final outstanding = (total - paid) < 0.05 ? 0.0 : total - paid;

  String cleanId = bookingId.replaceAll('BK-', '');
  if (cleanId.length > 12 && cleanId.contains('-')) {
    cleanId = cleanId.split('-').first.toUpperCase();
  }
  final invoiceNumber = 'INV-$cleanId';
  final displayOrderNumber = bookingId.length > 18 && bookingId.contains('-')
      ? 'BK-${bookingId.replaceAll('BK-', '').split('-').first.toUpperCase()}'
      : bookingId;
  final createdAt = (booking['createdAt'] ?? booking['bookingDate'] ?? '')
      .toString()
      .split('T')
      .first;

  // Due date = createdAt + 5 days (mirrors generateEstimatedDelivery)
  DateTime? due;
  try {
    due = DateTime.parse(createdAt).add(const Duration(days: 5));
  } catch (_) {
    due = DateTime.now().add(const Duration(days: 5));
  }
  final dueDate =
      '${due.year}-${due.month.toString().padLeft(2, '0')}-${due.day.toString().padLeft(2, '0')}';

  final resolvedStatus = isRefunded
      ? 'Refunded'
      : isPaid
          ? 'Paid'
          : 'Pending';

  final rawId = booking['id']?.toString() ?? booking['bookingId']?.toString() ?? booking['bookingNumber']?.toString();

  return _Invoice(
    invoiceNumber: invoiceNumber,
    orderNumber: displayOrderNumber,
    invoiceDate: createdAt,
    dueDate: dueDate,
    itemName: productName,
    totalAmount: total,
    paidAmount: paid,
    outstandingAmount: outstanding,
    cgstAmount: cgst,
    sgstAmount: sgst,
    paymentStatus: resolvedStatus,
    customerName: userName,
    customerId: booking['customerId']?.toString() ?? '',
    rawBookingId: rawId,
    paidVia: isPaid ? 'Online' : null,
  );
}

// ---------------------------------------------------------------------------
// Main Screen
// ---------------------------------------------------------------------------

class PaymentPortalScreen extends StatefulWidget {
  const PaymentPortalScreen({super.key});

  @override
  State<PaymentPortalScreen> createState() => _PaymentPortalScreenState();
}

class _PaymentPortalScreenState extends State<PaymentPortalScreen> {
  int _selectedTabIndex = 0; // 0=Pending, 1=Paid, 2=History, 3=Refunds
  String _selectedPaymentMethod = 'UPI';
  bool _isLoading = false;
  String? _error;

  List<_Invoice> _invoices = [];
  List<_Transaction> _transactions = [];

  double get _outstandingBalance => _invoices
      .where((i) => i.paymentStatus == 'Pending' || i.paymentStatus == 'Overdue')
      .fold(0.0, (sum, i) => sum + i.outstandingAmount);

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _loadData());
  }

  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    final user = context.read<AuthProvider>().user;
    // customerId = backend customerId field (falls back to user id)
    final customerId = user?.consumerId ?? user?.id ?? '';
    final userName = user?.name ?? 'Customer';

    try {
      final api = ApiService();
      // Try customer-specific endpoint first, fallback to filtered general endpoint
      Response resp;
      try {
        resp = customerId.isNotEmpty
            ? await api.getBookingsForCustomer(customerId)
            : await api.getAllBookings();
      } on DioException catch (_) {
        // Fallback: try getAllBookings with customerId query param
        resp = await api.getAllBookings(customerId: customerId.isNotEmpty ? customerId : null);
      }

      final rawData = resp.data;
      List<dynamic> bookings = [];

      if (rawData is List) {
        bookings = rawData;
      } else if (rawData is Map) {
        final d = rawData['data'];
        if (d is List) bookings = d;
      }

      final invoices = bookings.map((b) {
        final map = Map<String, dynamic>.from(b as Map);
        return _invoiceFromBooking(map, userName);
      }).toList();

      // Sort newest first
      invoices.sort((a, b) => b.invoiceDate.compareTo(a.invoiceDate));

      // Build transaction history from paid invoices in backend DB
      final transactions = invoices
          .where((i) => i.paymentStatus == 'Paid' || i.paymentStatus == 'Refunded')
          .map((i) => _Transaction(
                transactionId: 'TX-${i.orderNumber.replaceAll('BK-', '')}',
                invoiceNumber: i.invoiceNumber,
                orderNumber: i.orderNumber,
                amount: i.totalAmount,
                paymentMethod: i.paidVia ?? 'Online',
                transactionDate: i.invoiceDate,
                status: i.paymentStatus == 'Refunded' ? 'Refunded' : 'Success',
              ))
          .toList();

      if (mounted) {
        setState(() {
          _invoices = invoices;
          _transactions = transactions;
          _isLoading = false;
        });

        final args = ModalRoute.of(context)?.settings.arguments;
        if (args is Map && args['bookingId'] != null) {
          final targetId = args['bookingId'].toString();
          final matches = _invoices.where(
            (inv) => inv.orderNumber == targetId || inv.invoiceNumber.contains(targetId.replaceAll('BK-', '')),
          );
          final targetInv = matches.isNotEmpty
              ? matches.first
              : _Invoice(
                  invoiceNumber: 'INV-${targetId.replaceAll('BK-', '')}',
                  orderNumber: targetId,
                  invoiceDate: DateTime.now().toIso8601String().split('T').first,
                  dueDate: DateTime.now().add(const Duration(days: 5)).toIso8601String().split('T').first,
                  itemName: 'EcoFuel Cylinder Refill',
                  totalAmount: (args['amount'] as num?)?.toDouble() ?? 1499.0,
                  paidAmount: 0,
                  outstandingAmount: (args['amount'] as num?)?.toDouble() ?? 1499.0,
                  cgstAmount: 114.33,
                  sgstAmount: 114.33,
                  paymentStatus: 'Pending',
                  customerName: userName,
                  customerId: customerId,
                );
          WidgetsBinding.instance.addPostFrameCallback((_) {
            if (mounted) _showCheckoutModal(targetInv);
          });
        }
      }
    } on DioException catch (e) {
      if (mounted) {
        setState(() {
          _invoices = [];
          _transactions = [];
          _isLoading = false;
          _error = 'Network error: ${e.type.name}\nServer: ${ApiClient.baseUrl}';
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _invoices = [];
          _transactions = [];
          _isLoading = false;
          _error = 'Error: ${e.toString().substring(0, e.toString().length.clamp(0, 120))}';
        });
      }
    }
  }

  Future<void> _markInvoicePaid(_Invoice invoice) async {
    final targetId = (invoice.rawBookingId != null && invoice.rawBookingId!.isNotEmpty)
        ? invoice.rawBookingId!
        : invoice.orderNumber;

    try {
      await ApiService().updateCylinderBookingPayment(
        targetId,
        paymentStatus: 'PAID',
        paymentMode: _selectedPaymentMethod,
        paymentReference: 'TX-${DateTime.now().millisecondsSinceEpoch}',
      );
    } catch (e) {
      debugPrint('Error updating backend payment status: $e');
    }

    if (!mounted) return;
    setState(() {
      final idx = _invoices.indexWhere((i) => i.invoiceNumber == invoice.invoiceNumber);
      if (idx == -1) return;
      final old = _invoices[idx];
      _invoices[idx] = _Invoice(
        invoiceNumber: old.invoiceNumber,
        orderNumber: old.orderNumber,
        invoiceDate: old.invoiceDate,
        dueDate: old.dueDate,
        itemName: old.itemName,
        totalAmount: old.totalAmount,
        paidAmount: old.totalAmount,
        outstandingAmount: 0,
        cgstAmount: old.cgstAmount,
        sgstAmount: old.sgstAmount,
        paymentStatus: 'Paid',
        customerName: old.customerName,
        customerId: old.customerId,
        rawBookingId: old.rawBookingId,
        paidVia: _selectedPaymentMethod,
      );

      // Add transaction record
      _transactions.insert(
        0,
        _Transaction(
          transactionId: 'TX-${DateTime.now().millisecondsSinceEpoch}',
          invoiceNumber: old.invoiceNumber,
          orderNumber: old.orderNumber,
          amount: old.totalAmount,
          paymentMethod: _selectedPaymentMethod,
          transactionDate: DateTime.now().toIso8601String().split('T').first,
          status: 'Success',
        ),
      );
    });
  }

  Future<void> _markAllInvoicesPaid() async {
    final pending = _invoices.where((i) => i.paymentStatus == 'Pending').toList();
    if (pending.isEmpty) return;

    for (final inv in pending) {
      final targetId = (inv.rawBookingId != null && inv.rawBookingId!.isNotEmpty)
          ? inv.rawBookingId!
          : inv.orderNumber;
      try {
        await ApiService().updateCylinderBookingPayment(
          targetId,
          paymentStatus: 'PAID',
          paymentMode: _selectedPaymentMethod,
          paymentReference: 'TX-${DateTime.now().millisecondsSinceEpoch}',
        );
      } catch (e) {
        debugPrint('Error updating backend payment for ${inv.invoiceNumber}: $e');
      }
    }

    if (!mounted) return;
    setState(() {
      for (int i = 0; i < _invoices.length; i++) {
        final inv = _invoices[i];
        if (inv.paymentStatus == 'Pending') {
          _invoices[i] = _Invoice(
            invoiceNumber: inv.invoiceNumber,
            orderNumber: inv.orderNumber,
            invoiceDate: inv.invoiceDate,
            dueDate: inv.dueDate,
            itemName: inv.itemName,
            totalAmount: inv.totalAmount,
            paidAmount: inv.totalAmount,
            outstandingAmount: 0,
            cgstAmount: inv.cgstAmount,
            sgstAmount: inv.sgstAmount,
            paymentStatus: 'Paid',
            customerName: inv.customerName,
            customerId: inv.customerId,
            rawBookingId: inv.rawBookingId,
            paidVia: _selectedPaymentMethod,
          );

          _transactions.insert(
            0,
            _Transaction(
              transactionId: 'TX-${DateTime.now().millisecondsSinceEpoch}',
              invoiceNumber: inv.invoiceNumber,
              orderNumber: inv.orderNumber,
              amount: inv.totalAmount,
              paymentMethod: _selectedPaymentMethod,
              transactionDate: DateTime.now().toIso8601String().split('T').first,
              status: 'Success',
            ),
          );
        }
      }
    });
  }

  void _showCheckoutModal([_Invoice? invoice]) {
    final isPayAll = invoice == null;
    final totalToPay = isPayAll ? _outstandingBalance : invoice.outstandingAmount;
    final title = isPayAll ? 'Pay All Pending Invoices' : 'Pay ${invoice.invoiceNumber}';
    final subtitle = isPayAll
        ? '${_invoices.where((i) => i.paymentStatus == 'Pending').length} pending invoices will be cleared'
        : invoice.itemName;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) {
          return Container(
            padding: EdgeInsets.only(
              bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
              top: 24,
              left: 24,
              right: 24,
            ),
            decoration: const BoxDecoration(
              color: AppColors.white,
              borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
            ),
            child: SingleChildScrollView(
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
                      Expanded(
                        child: Text(
                          title,
                          style: const TextStyle(
                            fontSize: 17,
                            fontWeight: FontWeight.w800,
                            color: AppColors.primaryDark,
                          ),
                        ),
                      ),
                      Text(
                        '₹${totalToPay.toStringAsFixed(2)}',
                        style: const TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w900,
                          color: AppColors.primary,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    subtitle,
                    style: const TextStyle(fontSize: 12, color: AppColors.textSecondary),
                  ),
                  const Divider(height: 24),

                  if (!isPayAll) ...[
                    _detailRow('Order Number', invoice.orderNumber),
                    _detailRow('Customer', invoice.customerName),
                    _detailRow('Invoice Date', invoice.invoiceDate),
                    _detailRow('CGST (9%)', '₹${invoice.cgstAmount.toStringAsFixed(2)}'),
                    _detailRow('SGST (9%)', '₹${invoice.sgstAmount.toStringAsFixed(2)}'),
                    _detailRow('Total Amount', '₹${invoice.totalAmount.toStringAsFixed(2)}'),
                    const Divider(height: 20),
                  ],

                  const Text(
                    'SELECT PAYMENT METHOD',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      color: AppColors.primary,
                      letterSpacing: 1,
                    ),
                  ),
                  const SizedBox(height: 12),
                  _buildPaymentOption('UPI', 'UPI / GPay / PhonePe / Paytm / QR', Icons.qr_code_2, setModalState),
                  _buildPaymentOption('CARD', 'Credit / Debit Cards (Visa, Mastercard)', Icons.credit_card, setModalState),
                  _buildPaymentOption('NETBANKING', 'Net Banking (All Major Banks)', Icons.account_balance, setModalState),
                  _buildPaymentOption('WALLET', 'EcoFuel Wallet Balance', Icons.account_balance_wallet, setModalState),
                  _buildPaymentOption('COD', 'Cash on Delivery (COD)', Icons.local_shipping, setModalState),
                  const SizedBox(height: 20),

                  PrimaryButton(
                    text: 'Pay ₹${totalToPay.toStringAsFixed(2)} Now',
                    onPressed: () async {
                      final messenger = ScaffoldMessenger.of(context);
                      Navigator.pop(ctx);
                      if (isPayAll) {
                        await _markAllInvoicesPaid();
                        AppNotificationService.notifyPayment(
                          amount: totalToPay,
                          paymentMethod: _selectedPaymentMethod,
                        );
                        if (mounted) {
                          messenger.showSnackBar(
                            SnackBar(
                              content: Text(
                                'Payment of ₹${totalToPay.toStringAsFixed(2)} via $_selectedPaymentMethod successful! All invoices cleared.',
                              ),
                              backgroundColor: AppColors.primary,
                              duration: const Duration(seconds: 3),
                            ),
                          );
                        }
                      } else {
                        await _markInvoicePaid(invoice);
                        AppNotificationService.notifyPayment(
                          amount: totalToPay,
                          paymentMethod: _selectedPaymentMethod,
                          invoiceNumber: invoice.invoiceNumber,
                        );
                        if (mounted) {
                          messenger.showSnackBar(
                            SnackBar(
                              content: Text(
                                'Payment of ₹${totalToPay.toStringAsFixed(2)} via $_selectedPaymentMethod successful! Invoice ${invoice.invoiceNumber} marked as PAID.',
                              ),
                              backgroundColor: AppColors.primary,
                              duration: const Duration(seconds: 3),
                            ),
                          );
                        }
                      }
                    },
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _detailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
          Text(value,
              style: const TextStyle(
                  fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
        ],
      ),
    );
  }

  Widget _buildPaymentOption(String key, String title, IconData icon, StateSetter setModalState) {
    final isSelected = _selectedPaymentMethod == key;
    return GestureDetector(
      onTap: () {
        setModalState(() => _selectedPaymentMethod = key);
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 10),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primarySurface : AppColors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isSelected ? AppColors.primary : AppColors.divider,
            width: isSelected ? 1.5 : 1,
          ),
        ),
        child: Row(
          children: [
            Icon(icon,
                color: isSelected ? AppColors.primary : AppColors.textSecondary, size: 22),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                title,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                  color: isSelected ? AppColors.primaryDark : AppColors.textPrimary,
                ),
              ),
            ),
            Icon(
              isSelected ? Icons.radio_button_checked : Icons.radio_button_unchecked,
              color: isSelected ? AppColors.primary : Colors.grey,
              size: 20,
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: CustomAppBar(
        title: 'Payment Portal',
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadData,
            tooltip: 'Refresh',
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : _error != null && _invoices.isEmpty
              ? _buildError()
              : Column(
                  children: [
                    _buildSummaryCards(),
                    _buildTabBar(),
                    Expanded(child: _buildTabContent()),
                  ],
                ),
    );
  }

  Widget _buildSummaryCards() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: const BoxDecoration(
        color: AppColors.primaryDark,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Top Row: Total Outstanding Balance label + Wallet Chip
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'TOTAL OUTSTANDING BALANCE',
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.w800,
                  color: Colors.white70,
                  letterSpacing: 1,
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: const Color(0xFF1B5E20),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: const Color(0xFF81C784)),
                ),
                child: const Text(
                  'Wallet: ₹350',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w900,
                    color: Colors.white,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),

          // Balance Amount
          Text(
            _outstandingBalance == 0
                ? '₹0'
                : '₹${_outstandingBalance.toStringAsFixed(0)}',
            style: const TextStyle(
              fontSize: 32,
              fontWeight: FontWeight.w900,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 12),

          // Pay All Pending Invoices Button
          if (_outstandingBalance > 0)
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: () {
                  _showCheckoutModal();
                },
                icon: const Icon(Icons.payment, size: 16),
                label: const Text('Pay All Pending Invoices'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.accent,
                  foregroundColor: AppColors.primaryDark,
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  textStyle:
                      const TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10)),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildTabBar() {
    final labels = ['PENDING PAYMENTS', 'PAID INVOICES', 'REFUND STATUS', 'TRANSACTION HISTORY'];
    final counts = [
      _invoices.where((i) => i.paymentStatus == 'Pending').length,
      _invoices.where((i) => i.paymentStatus == 'Paid').length,
      _invoices.where((i) => i.paymentStatus == 'Refunded').length,
      _transactions.length,
    ];

    return Container(
      color: AppColors.white,
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: Row(
          children: List.generate(labels.length, (index) {
            final isSelected = _selectedTabIndex == index;
            return GestureDetector(
              onTap: () => setState(() => _selectedTabIndex = index),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
                decoration: BoxDecoration(
                  border: Border(
                    bottom: BorderSide(
                      color: isSelected ? AppColors.primary : Colors.transparent,
                      width: 2.5,
                    ),
                  ),
                ),
                child: Row(
                  children: [
                    Text(
                      labels[index],
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
                        color: isSelected ? AppColors.primary : AppColors.textSecondary,
                      ),
                    ),
                    if (counts[index] > 0) ...[
                      const SizedBox(width: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: isSelected ? AppColors.primary : Colors.grey.shade200,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Text(
                          '${counts[index]}',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w900,
                            color: isSelected ? Colors.white : AppColors.textSecondary,
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            );
          }),
        ),
      ),
    );
  }

  Widget _buildTabContent() {
    switch (_selectedTabIndex) {
      case 0:
        final pending =
            _invoices.where((i) => i.paymentStatus == 'Pending').toList();
        return pending.isEmpty
            ? _buildEmpty('No pending invoices.', '● Account Settled')
            : _buildInvoiceList(pending);
      case 1:
        final paid = _invoices.where((i) => i.paymentStatus == 'Paid').toList();
        return paid.isEmpty
            ? _buildEmpty('No paid invoices yet.', 'Payments will appear here once completed.')
            : _buildInvoiceList(paid);
      case 2:
        final refunds =
            _invoices.where((i) => i.paymentStatus == 'Refunded').toList();
        return refunds.isEmpty
            ? _buildEmpty('No refund requests.', '0 Active Refunds')
            : _buildInvoiceList(refunds);
      default:
        return _transactions.isEmpty
            ? _buildEmpty('No transaction history.', 'Payments will be recorded here.')
            : _buildTransactionList();
    }
  }

  Widget _buildInvoiceList(List<_Invoice> list) {
    return RefreshIndicator(
      color: AppColors.primary,
      onRefresh: _loadData,
      child: ListView.builder(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        itemCount: list.length,
        itemBuilder: (ctx, i) => _buildInvoiceCard(list[i]),
      ),
    );
  }

  Widget _buildInvoiceCard(_Invoice inv) {
    final isPending = inv.paymentStatus == 'Pending';
    final isPaid = inv.paymentStatus == 'Paid';

    final badgeColor = isPending
        ? Colors.orange
        : isPaid
            ? AppColors.primary
            : Colors.red;
    final badgeBg = isPending
        ? Colors.orange.shade50
        : isPaid
            ? AppColors.primarySurface
            : Colors.red.shade50;

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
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
          // Header Row
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  'INVOICE: ${inv.invoiceNumber}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w900,
                    color: AppColors.primaryDark,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: badgeBg,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: badgeColor),
                ),
                child: Row(
                  children: [
                    Icon(
                      isPaid ? Icons.check_circle : isPending ? Icons.schedule : Icons.replay,
                      size: 12,
                      color: badgeColor,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      inv.paymentStatus.toUpperCase(),
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w900,
                        color: badgeColor,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Detail Grid (mirrors the website layout)
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _smallLabel('Order Number'),
                    Text(
                      inv.orderNumber,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: AppColors.primaryDark,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _smallLabel('Customer Name'),
                    Text(
                      inv.customerName,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _smallLabel('Invoice Date'),
                    Text(inv.invoiceDate,
                        style: const TextStyle(
                            fontSize: 13, color: AppColors.textPrimary)),
                  ],
                ),
              ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _smallLabel(isPaid ? 'Paid Date' : 'Due Date'),
                    Text(isPaid ? inv.invoiceDate : inv.dueDate,
                        style: const TextStyle(
                            fontSize: 13, color: AppColors.textPrimary)),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Item
          Text(
            inv.itemName,
            style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppColors.textSecondary),
          ),
          const Divider(height: 20),

          // Total Row
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                isPaid ? 'Total Amount Settled' : 'Outstanding Amount',
                style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textSecondary),
              ),
              Text(
                '₹${(isPending ? inv.outstandingAmount : inv.totalAmount).toStringAsFixed(2)}',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w900,
                  color:
                      isPaid ? AppColors.primary : AppColors.primaryDark,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Actions
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                          content: Text('Downloading ${inv.invoiceNumber}...')),
                    );
                  },
                  icon: const Icon(Icons.insert_drive_file_outlined, size: 14),
                  label: const Text('VIEW INVOICE'),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: AppColors.primary,
                    side: const BorderSide(color: AppColors.divider),
                    textStyle: const TextStyle(
                        fontSize: 11, fontWeight: FontWeight.w700),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(8)),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: isPending
                    ? ElevatedButton(
                        onPressed: () => _showCheckoutModal(inv),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.primary,
                          foregroundColor: AppColors.white,
                          textStyle: const TextStyle(
                              fontSize: 11, fontWeight: FontWeight.w700),
                          shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(8)),
                        ),
                        child: const Text('PAY NOW'),
                      )
                    : OutlinedButton.icon(
                        onPressed: () {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                                content: Text(
                                    'Saving ${inv.invoiceNumber} as PDF...')),
                          );
                        },
                        icon: const Icon(Icons.download, size: 14),
                        label: const Text('SAVE INVOICE'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: AppColors.primary,
                          side: const BorderSide(color: AppColors.divider),
                          textStyle: const TextStyle(
                              fontSize: 11, fontWeight: FontWeight.w700),
                          shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(8)),
                        ),
                      ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _smallLabel(String text) => Text(
        text,
        style: const TextStyle(
          fontSize: 10,
          fontWeight: FontWeight.w600,
          color: AppColors.textHint,
        ),
      );

  Widget _buildTransactionList() {
    return RefreshIndicator(
      color: AppColors.primary,
      onRefresh: _loadData,
      child: ListView.builder(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        itemCount: _transactions.length,
        itemBuilder: (ctx, i) => _buildTransactionCard(_transactions[i]),
      ),
    );
  }

  Widget _buildTransactionCard(_Transaction txn) {
    final isSuccess = txn.status == 'Success';
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.divider),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: isSuccess ? Colors.green.shade50 : Colors.red.shade50,
              shape: BoxShape.circle,
            ),
            child: Icon(
              isSuccess ? Icons.arrow_upward : Icons.replay,
              color: isSuccess ? Colors.green : Colors.red,
              size: 20,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  txn.invoiceNumber,
                  style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textPrimary),
                ),
                const SizedBox(height: 2),
                Text(
                  '${txn.transactionId} • ${txn.transactionDate} • ${txn.paymentMethod}',
                  style: const TextStyle(
                      fontSize: 11, color: AppColors.textHint),
                ),
              ],
            ),
          ),
          Text(
            '-₹${txn.amount.toStringAsFixed(2)}',
            style: const TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w900,
              color: AppColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmpty(String title, String sub) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.receipt_long_outlined, size: 48, color: Colors.grey),
          const SizedBox(height: 12),
          Text(title,
              style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textPrimary)),
          const SizedBox(height: 4),
          Text(sub,
              style: const TextStyle(
                  fontSize: 12, color: AppColors.textSecondary)),
        ],
      ),
    );
  }

  Widget _buildError() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.wifi_off, size: 56, color: Colors.grey),
            const SizedBox(height: 16),
            const Text(
              'Unable to connect to backend',
              textAlign: TextAlign.center,
              style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16),
            ),
            const SizedBox(height: 8),
            Text(
              _error ?? '',
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 12, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 6),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: Colors.orange.shade50,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.orange.shade200),
              ),
              child: Text(
                '⚠️ Make sure your phone is on the same Wi-Fi as your PC and Windows Firewall allows port 8082.\n\nServer: ${ApiClient.baseUrl}',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 11, color: Colors.orange.shade800),
              ),
            ),
            const SizedBox(height: 16),
            ElevatedButton.icon(
              onPressed: _loadData,
              icon: const Icon(Icons.refresh),
              label: const Text('Retry'),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: AppColors.white,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
