import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/primary_button.dart';

class PaymentMethodItem {
  final String id;
  final String type; // 'UPI', 'CARD', 'NETBANKING', 'WALLET', 'COD'
  final String title;
  final String subtitle;
  final String iconType; // 'gpay', 'phonepe', 'paytm', 'visa', 'mastercard', 'bank', 'wallet', 'cod'
  final bool isDefault;

  PaymentMethodItem({
    required this.id,
    required this.type,
    required this.title,
    required this.subtitle,
    required this.iconType,
    this.isDefault = false,
  });

  PaymentMethodItem copyWith({
    String? id,
    String? type,
    String? title,
    String? subtitle,
    String? iconType,
    bool? isDefault,
  }) {
    return PaymentMethodItem(
      id: id ?? this.id,
      type: type ?? this.type,
      title: title ?? this.title,
      subtitle: subtitle ?? this.subtitle,
      iconType: iconType ?? this.iconType,
      isDefault: isDefault ?? this.isDefault,
    );
  }

  factory PaymentMethodItem.fromJson(Map<String, dynamic> json) => PaymentMethodItem(
        id: json['id'] ?? '',
        type: json['type'] ?? 'UPI',
        title: json['title'] ?? '',
        subtitle: json['subtitle'] ?? '',
        iconType: json['iconType'] ?? 'gpay',
        isDefault: json['isDefault'] ?? false,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'type': type,
        'title': title,
        'subtitle': subtitle,
        'iconType': iconType,
        'isDefault': isDefault,
      };
}

class PaymentMethodsScreen extends StatefulWidget {
  const PaymentMethodsScreen({super.key});

  @override
  State<PaymentMethodsScreen> createState() => _PaymentMethodsScreenState();
}

class _PaymentMethodsScreenState extends State<PaymentMethodsScreen> {
  static const String _storageKey = 'saved_payment_methods_list';
  static const String _walletStorageKey = 'ecofuel_wallet_balance';

  List<PaymentMethodItem> _methods = [];
  double _walletBalance = 1250.0;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadPaymentMethods();
  }

  Future<void> _loadPaymentMethods() async {
    setState(() => _isLoading = true);
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    final wallet = prefs.getDouble(_walletStorageKey);

    if (wallet != null) {
      _walletBalance = wallet;
    }

    if (raw != null && raw.isNotEmpty) {
      try {
        final List<dynamic> list = jsonDecode(raw);
        _methods = list.map((item) => PaymentMethodItem.fromJson(item as Map<String, dynamic>)).toList();
      } catch (e) {
        debugPrint('Error parsing saved payment methods: $e');
        _methods = _seedDefaultMethods();
      }
    } else {
      _methods = _seedDefaultMethods();
      await _saveMethods();
    }

    if (mounted) setState(() => _isLoading = false);
  }

  List<PaymentMethodItem> _seedDefaultMethods() {
    return [
      PaymentMethodItem(
        id: 'pm_upi_1',
        type: 'UPI',
        title: 'Google Pay (UPI)',
        subtitle: 'vazhmuni@oksbi',
        iconType: 'gpay',
        isDefault: true,
      ),
      PaymentMethodItem(
        id: 'pm_upi_2',
        type: 'UPI',
        title: 'PhonePe (UPI)',
        subtitle: '9876543210@ybl',
        iconType: 'phonepe',
        isDefault: false,
      ),
      PaymentMethodItem(
        id: 'pm_card_1',
        type: 'CARD',
        title: 'HDFC Bank Visa Platinum',
        subtitle: '•••• 4242 | Exp: 08/28',
        iconType: 'visa',
        isDefault: false,
      ),
      PaymentMethodItem(
        id: 'pm_card_2',
        type: 'CARD',
        title: 'ICICI Bank Coral Mastercard',
        subtitle: '•••• 8891 | Exp: 11/26',
        iconType: 'mastercard',
        isDefault: false,
      ),
      PaymentMethodItem(
        id: 'pm_net_1',
        type: 'NETBANKING',
        title: 'State Bank of India',
        subtitle: 'Internet Banking Account',
        iconType: 'bank',
        isDefault: false,
      ),
      PaymentMethodItem(
        id: 'pm_cod',
        type: 'COD',
        title: 'Cash on Delivery (COD)',
        subtitle: 'Pay at doorstep via Cash or QR code',
        iconType: 'cod',
        isDefault: false,
      ),
    ];
  }

  Future<void> _saveMethods() async {
    final prefs = await SharedPreferences.getInstance();
    final jsonString = jsonEncode(_methods.map((m) => m.toJson()).toList());
    await prefs.setString(_storageKey, jsonString);
    await prefs.setDouble(_walletStorageKey, _walletBalance);
  }

  Future<void> _setDefaultMethod(String id) async {
    setState(() {
      _methods = _methods.map((m) => m.copyWith(isDefault: m.id == id)).toList();
    });
    await _saveMethods();
    if (mounted) {
      final selected = _methods.firstWhere((m) => m.id == id);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('${selected.title} set as default payment method'),
          backgroundColor: AppColors.primary,
          duration: const Duration(seconds: 2),
        ),
      );
    }
  }

  Future<void> _deleteMethod(PaymentMethodItem item) async {
    if (item.type == 'COD') {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Cash on Delivery cannot be removed')),
      );
      return;
    }

    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Remove Payment Method', style: TextStyle(fontWeight: FontWeight.bold)),
        content: Text('Are you sure you want to remove "${item.title}"?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Cancel', style: TextStyle(color: Colors.grey)),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.error),
            child: const Text('Remove', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );

    if (confirm == true) {
      setState(() {
        _methods.removeWhere((m) => m.id == item.id);
        if (item.isDefault && _methods.isNotEmpty) {
          _methods[0] = _methods[0].copyWith(isDefault: true);
        }
      });
      await _saveMethods();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('${item.title} removed'),
            backgroundColor: AppColors.textSecondary,
            duration: const Duration(seconds: 2),
          ),
        );
      }
    }
  }

  void _showAddMethodModal() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => _AddPaymentMethodSheet(
        onAdd: (PaymentMethodItem newItem) async {
          setState(() {
            if (newItem.isDefault) {
              _methods = _methods.map((m) => m.copyWith(isDefault: false)).toList();
            }
            _methods.insert(0, newItem);
          });
          await _saveMethods();
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text('${newItem.title} added successfully!'),
                backgroundColor: AppColors.primary,
                duration: const Duration(seconds: 2),
              ),
            );
          }
        },
      ),
    );
  }

  void _showTopUpWalletDialog() {
    final controller = TextEditingController(text: '500');
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Top Up EcoFuel Wallet', style: TextStyle(fontWeight: FontWeight.bold)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Add balance to your EcoFuel Wallet for instant 1-tap refill payments.',
              style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: controller,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                prefixText: '₹ ',
                labelText: 'Amount (INR)',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              children: ['₹250', '₹500', '₹1000', '₹2000'].map((amt) {
                return ActionChip(
                  label: Text(amt, style: const TextStyle(fontSize: 12)),
                  onPressed: () {
                    controller.text = amt.replaceAll('₹', '');
                  },
                );
              }).toList(),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel', style: TextStyle(color: Colors.grey)),
          ),
          ElevatedButton(
            onPressed: () async {
              final amt = double.tryParse(controller.text) ?? 0;
              if (amt > 0) {
                final messenger = ScaffoldMessenger.of(context);
                Navigator.pop(ctx);
                setState(() => _walletBalance += amt);
                await _saveMethods();
                if (mounted) {
                  messenger.showSnackBar(
                    SnackBar(
                      content: Text('Added ₹$amt to EcoFuel Wallet!'),
                      backgroundColor: AppColors.primary,
                    ),
                  );
                }
              }
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.primary,
              minimumSize: const Size(0, 40),
            ),
            child: const Text('Add Funds', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final upiMethods = _methods.where((m) => m.type == 'UPI').toList();
    final cardMethods = _methods.where((m) => m.type == 'CARD').toList();
    final netMethods = _methods.where((m) => m.type == 'NETBANKING').toList();
    final codMethods = _methods.where((m) => m.type == 'COD').toList();

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: CustomAppBar(
        title: 'Payment Methods',
        actions: [
          IconButton(
            icon: const Icon(Icons.add_card_outlined),
            tooltip: 'Add Payment Method',
            onPressed: _showAddMethodModal,
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _showAddMethodModal,
        backgroundColor: AppColors.primary,
        icon: const Icon(Icons.add, color: Colors.white),
        label: const Text(
          'Add Payment Method',
          style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white),
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : RefreshIndicator(
              onRefresh: _loadPaymentMethods,
              color: AppColors.primary,
              child: ListView(
                padding: const EdgeInsets.only(
                  left: AppSizes.screenPadding,
                  right: AppSizes.screenPadding,
                  top: 16,
                  bottom: 80,
                ),
                children: [
                  _buildWalletCard(),
                  const SizedBox(height: 20),

                  // UPI Section
                  if (upiMethods.isNotEmpty) ...[
                    _buildSectionHeader('UPI ACCOUNTS & VPA', Icons.qr_code_2),
                    ...upiMethods.map((m) => _buildMethodCard(m)),
                    const SizedBox(height: 16),
                  ],

                  // Cards Section
                  if (cardMethods.isNotEmpty) ...[
                    _buildSectionHeader('CREDIT & DEBIT CARDS', Icons.credit_card),
                    ...cardMethods.map((m) => _buildMethodCard(m)),
                    const SizedBox(height: 16),
                  ],

                  // Net Banking Section
                  if (netMethods.isNotEmpty) ...[
                    _buildSectionHeader('NET BANKING', Icons.account_balance),
                    ...netMethods.map((m) => _buildMethodCard(m)),
                    const SizedBox(height: 16),
                  ],

                  // COD Section
                  if (codMethods.isNotEmpty) ...[
                    _buildSectionHeader('PAY ON DELIVERY', Icons.local_shipping),
                    ...codMethods.map((m) => _buildMethodCard(m)),
                  ],
                ],
              ),
            ),
    );
  }

  Widget _buildWalletCard() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF0F3E22), Color(0xFF1B6A3B), Color(0xFF2E8540)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF1B6A3B).withOpacity(0.3),
            blurRadius: 16,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.15),
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.account_balance_wallet, color: Colors.white, size: 20),
                  ),
                  const SizedBox(width: 10),
                  const Text(
                    'EcoFuel Wallet',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: Colors.white,
                      letterSpacing: 0.5,
                    ),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.white30),
                ),
                child: const Text(
                  'Instant Checkout',
                  style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.white),
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),
          const Text(
            'AVAILABLE BALANCE',
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w800,
              color: Colors.white70,
              letterSpacing: 1.2,
            ),
          ),
          const SizedBox(height: 4),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '₹${_walletBalance.toStringAsFixed(2)}',
                style: const TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.w900,
                  color: Colors.white,
                ),
              ),
              ElevatedButton.icon(
                onPressed: _showTopUpWalletDialog,
                icon: const Icon(Icons.add, size: 16),
                label: const Text('Top Up'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.accent,
                  foregroundColor: AppColors.primaryDark,
                  minimumSize: const Size(0, 36),
                  elevation: 0,
                  textStyle: const TextStyle(fontWeight: FontWeight.w900, fontSize: 13),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          const Divider(color: Colors.white24),
          const SizedBox(height: 4),
          const Text(
            'Use wallet balance for instant 1-click refill payments with 2% cashback.',
            style: TextStyle(fontSize: 11, color: Colors.white70),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(String title, IconData icon) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10, top: 6),
      child: Row(
        children: [
          Icon(icon, size: 16, color: AppColors.primary),
          const SizedBox(width: 8),
          Text(
            title,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w800,
              color: AppColors.primaryDark,
              letterSpacing: 0.8,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMethodCard(PaymentMethodItem item) {
    Widget leadingIcon;
    switch (item.iconType) {
      case 'gpay':
        leadingIcon = Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(color: Colors.blue.shade50, borderRadius: BorderRadius.circular(10)),
          child: const Icon(Icons.g_mobiledata, color: Colors.blue, size: 26),
        );
        break;
      case 'phonepe':
        leadingIcon = Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(color: Colors.purple.shade50, borderRadius: BorderRadius.circular(10)),
          child: const Icon(Icons.phone_android, color: Colors.purple, size: 22),
        );
        break;
      case 'visa':
      case 'mastercard':
        leadingIcon = Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(color: Colors.amber.shade50, borderRadius: BorderRadius.circular(10)),
          child: const Icon(Icons.credit_card, color: Colors.amber, size: 22),
        );
        break;
      case 'bank':
        leadingIcon = Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(color: Colors.teal.shade50, borderRadius: BorderRadius.circular(10)),
          child: const Icon(Icons.account_balance, color: Colors.teal, size: 22),
        );
        break;
      case 'cod':
        leadingIcon = Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(color: Colors.green.shade50, borderRadius: BorderRadius.circular(10)),
          child: const Icon(Icons.local_shipping, color: AppColors.primary, size: 22),
        );
        break;
      default:
        leadingIcon = Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(color: Colors.grey.shade100, borderRadius: BorderRadius.circular(10)),
          child: const Icon(Icons.payment, color: AppColors.textPrimary, size: 22),
        );
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: item.isDefault ? AppColors.primary : AppColors.divider,
          width: item.isDefault ? 1.8 : 1,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.02),
            blurRadius: 6,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: InkWell(
        onTap: () => _setDefaultMethod(item.id),
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          child: Row(
            children: [
              leadingIcon,
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Flexible(
                          child: Text(
                            item.title,
                            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
                          ),
                        ),
                        if (item.isDefault) ...[
                          const SizedBox(width: 8),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(
                              color: AppColors.primarySurface,
                              borderRadius: BorderRadius.circular(6),
                              border: Border.all(color: AppColors.primary.withOpacity(0.3)),
                            ),
                            child: const Text(
                              'DEFAULT',
                              style: TextStyle(fontSize: 9, fontWeight: FontWeight.w900, color: AppColors.primaryDark),
                            ),
                          ),
                        ],
                      ],
                    ),
                    const SizedBox(height: 3),
                    Text(
                      item.subtitle,
                      style: const TextStyle(fontSize: 12, color: AppColors.textSecondary),
                    ),
                  ],
                ),
              ),
              if (item.type != 'COD')
                IconButton(
                  icon: const Icon(Icons.delete_outline, size: 18, color: Colors.grey),
                  tooltip: 'Delete',
                  onPressed: () => _deleteMethod(item),
                ),
              Radio<bool>(
                value: true,
                groupValue: item.isDefault,
                activeColor: AppColors.primary,
                onChanged: (_) => _setDefaultMethod(item.id),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ---------------------------------------------------------------------------
// Add Payment Method Bottom Sheet Form
// ---------------------------------------------------------------------------

class _AddPaymentMethodSheet extends StatefulWidget {
  final ValueChanged<PaymentMethodItem> onAdd;

  const _AddPaymentMethodSheet({required this.onAdd});

  @override
  State<_AddPaymentMethodSheet> createState() => _AddPaymentMethodSheetState();
}

class _AddPaymentMethodSheetState extends State<_AddPaymentMethodSheet> {
  int _selectedTab = 0; // 0 = UPI, 1 = Card
  final _formKey = GlobalKey<FormState>();

  // UPI Fields
  final _upiController = TextEditingController();

  // Card Fields
  final _cardNumberController = TextEditingController();
  final _cardHolderController = TextEditingController();
  final _expiryController = TextEditingController();
  final _cvvController = TextEditingController();

  bool _isDefault = false;

  @override
  void dispose() {
    _upiController.dispose();
    _cardNumberController.dispose();
    _cardHolderController.dispose();
    _expiryController.dispose();
    _cvvController.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;

    if (_selectedTab == 0) {
      // Add UPI
      final upi = _upiController.text.trim();
      String appName = 'UPI ID';
      String iconType = 'gpay';
      if (upi.contains('ok') || upi.contains('sbi')) {
        appName = 'Google Pay';
        iconType = 'gpay';
      } else if (upi.contains('ybl') || upi.contains('axl')) {
        appName = 'PhonePe';
        iconType = 'phonepe';
      } else if (upi.contains('paytm')) {
        appName = 'Paytm UPI';
        iconType = 'paytm';
      }

      widget.onAdd(
        PaymentMethodItem(
          id: 'pm_upi_${DateTime.now().millisecondsSinceEpoch}',
          type: 'UPI',
          title: '$appName ($upi)',
          subtitle: upi,
          iconType: iconType,
          isDefault: _isDefault,
        ),
      );
    } else {
      // Add Card
      final cardRaw = _cardNumberController.text.replaceAll(' ', '').trim();
      final last4 = cardRaw.length >= 4 ? cardRaw.substring(cardRaw.length - 4) : '0000';
      final isVisa = cardRaw.startsWith('4');
      final network = isVisa ? 'Visa' : 'Mastercard';
      final iconType = isVisa ? 'visa' : 'mastercard';

      widget.onAdd(
        PaymentMethodItem(
          id: 'pm_card_${DateTime.now().millisecondsSinceEpoch}',
          type: 'CARD',
          title: '$network Card (•••• $last4)',
          subtitle: '${_cardHolderController.text.trim()} | Exp: ${_expiryController.text.trim()}',
          iconType: iconType,
          isDefault: _isDefault,
        ),
      );
    }

    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.only(
        top: 24,
        left: 24,
        right: 24,
        bottom: MediaQuery.of(context).viewInsets.bottom + 24,
      ),
      decoration: const BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: SingleChildScrollView(
        child: Form(
          key: _formKey,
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
                    'Add Payment Method',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                      color: AppColors.primaryDark,
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, color: Colors.grey),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
              const SizedBox(height: 16),

              // Tab Selector: UPI vs Card
              Container(
                decoration: BoxDecoration(
                  color: Colors.grey.shade100,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: GestureDetector(
                        onTap: () => setState(() => _selectedTab = 0),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          decoration: BoxDecoration(
                            color: _selectedTab == 0 ? AppColors.primary : Colors.transparent,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Center(
                            child: Text(
                              'UPI ID / VPA',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.bold,
                                color: _selectedTab == 0 ? Colors.white : AppColors.textPrimary,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => setState(() => _selectedTab = 1),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          decoration: BoxDecoration(
                            color: _selectedTab == 1 ? AppColors.primary : Colors.transparent,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Center(
                            child: Text(
                              'Debit / Credit Card',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.bold,
                                color: _selectedTab == 1 ? Colors.white : AppColors.textPrimary,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              if (_selectedTab == 0) ...[
                // UPI Form
                TextFormField(
                  controller: _upiController,
                  decoration: InputDecoration(
                    labelText: 'UPI ID / VPA',
                    hintText: 'e.g. mobile@upi or username@okhdfcbank',
                    prefixIcon: const Icon(Icons.alternate_email, color: AppColors.primary),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  validator: (v) {
                    if (v == null || v.trim().isEmpty) return 'Please enter your UPI ID';
                    if (!v.contains('@')) return 'Enter a valid UPI ID (e.g. name@bank)';
                    return null;
                  },
                ),
                const SizedBox(height: 10),
                const Text(
                  'A small test authorization of ₹1 will be automatically refunded.',
                  style: TextStyle(fontSize: 11, color: AppColors.textSecondary),
                ),
              ] else ...[
                // Card Form
                TextFormField(
                  controller: _cardNumberController,
                  keyboardType: TextInputType.number,
                  maxLength: 19,
                  decoration: InputDecoration(
                    labelText: 'Card Number',
                    hintText: '1234 5678 9012 3456',
                    counterText: '',
                    prefixIcon: const Icon(Icons.credit_card, color: AppColors.primary),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  validator: (v) {
                    final clean = (v ?? '').replaceAll(' ', '');
                    if (clean.length < 15) return 'Enter a valid 16-digit card number';
                    return null;
                  },
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _cardHolderController,
                  textCapitalization: TextCapitalization.characters,
                  decoration: InputDecoration(
                    labelText: 'Cardholder Name',
                    hintText: 'e.g. VAZHMUNI M',
                    prefixIcon: const Icon(Icons.person_outline, color: AppColors.primary),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: _expiryController,
                        keyboardType: TextInputType.datetime,
                        maxLength: 5,
                        decoration: InputDecoration(
                          labelText: 'Expiry (MM/YY)',
                          hintText: '08/28',
                          counterText: '',
                          prefixIcon: const Icon(Icons.calendar_today, size: 18, color: AppColors.primary),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                        ),
                        validator: (v) => (v == null || !v.contains('/')) ? 'MM/YY' : null,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: TextFormField(
                        controller: _cvvController,
                        keyboardType: TextInputType.number,
                        obscureText: true,
                        maxLength: 4,
                        decoration: InputDecoration(
                          labelText: 'CVV',
                          hintText: '•••',
                          counterText: '',
                          prefixIcon: const Icon(Icons.lock_outline, size: 18, color: AppColors.primary),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                        ),
                        validator: (v) => (v == null || v.trim().length < 3) ? '3 digits' : null,
                      ),
                    ),
                  ],
                ),
              ],

              const SizedBox(height: 16),
              CheckboxListTile(
                contentPadding: EdgeInsets.zero,
                value: _isDefault,
                title: const Text('Set as default payment method', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                activeColor: AppColors.primary,
                controlAffinity: ListTileControlAffinity.leading,
                onChanged: (val) => setState(() => _isDefault = val ?? false),
              ),
              const SizedBox(height: 20),

              PrimaryButton(
                text: 'Save Payment Method',
                icon: Icons.check,
                onPressed: _submit,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
