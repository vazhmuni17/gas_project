import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../app/routes.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../models/cylinder_model.dart';
import '../../providers/auth_provider.dart';
import '../../providers/booking_provider.dart';
import '../../providers/cylinder_provider.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/custom_text_field.dart';
import '../../widgets/custom_dropdown.dart';
import '../../services/app_notification_service.dart';

class BookCylinderScreen extends StatefulWidget {
  const BookCylinderScreen({super.key});

  @override
  State<BookCylinderScreen> createState() => _BookCylinderScreenState();
}

class _BookCylinderScreenState extends State<BookCylinderScreen> {
  bool _initialized = false;
  bool _agreeToTerms = false;
  
  String? _selectedCity;
  String? _selectedState;
  String? _selectedTimeSlot;
  DateTime? _selectedDate;

  final _nameController = TextEditingController();
  final _mobileController = TextEditingController();
  final _emailController = TextEditingController();
  final _addressController = TextEditingController();
  final _pincodeController = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final user = context.read<AuthProvider>().user;
      if (user != null) {
        _nameController.text = user.name;
        _mobileController.text = user.mobile;
        _emailController.text = user.email;
      }
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_initialized) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        final provider = context.read<CylinderProvider>();
        if (provider.cylinders.isEmpty) {
          provider.init();
        }
        final arg = ModalRoute.of(context)?.settings.arguments;
        if (arg is CylinderModel) {
          provider.selectCylinder(arg);
        } else if (arg is String) {
          provider.selectCylinderBySize(arg);
        } else if (provider.selectedCylinder == null) {
          if (provider.cylinders.isNotEmpty) {
            provider.selectCylinder(provider.cylinders.length > 1 ? provider.cylinders[1] : provider.cylinders.first);
          }
        }
      });
      _initialized = true;
    }
  }

  void _onProceedToCheckout() {
    if (!_agreeToTerms) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please accept the Terms & Conditions to proceed.')),
      );
      return;
    }

    if (_nameController.text.isEmpty ||
        _mobileController.text.isEmpty ||
        _addressController.text.isEmpty ||
        _selectedCity == null ||
        _selectedDate == null ||
        _selectedTimeSlot == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please fill all mandatory fields.')),
      );
      return;
    }

    _showIntegratedPaymentSheet();
  }

  void _showIntegratedPaymentSheet() {
    String selectedPaymentMethod = 'UPI'; // 'UPI', 'CARD', 'COD'

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => StatefulBuilder(
        builder: (modalCtx, setModalState) {
          final provider = context.watch<CylinderProvider>();
          final totalAmount = provider.total.toInt();

          return Container(
            padding: const EdgeInsets.all(24),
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
                      const Text(
                        'Select Payment Method',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w900,
                          color: AppColors.primaryDark,
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => Navigator.pop(modalCtx),
                      ),
                    ],
                  ),
                  const Divider(),
                  const SizedBox(height: 10),

                  // Amount Payable Highlight Card
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.primarySurface,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: AppColors.primary.withValues(alpha: 0.2)),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'TOTAL PAYABLE AMOUNT',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w800,
                                color: AppColors.textSecondary,
                                letterSpacing: 0.5,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              '${provider.selectedCylinder?.size.toUpperCase() ?? '14.2KG'} x ${provider.quantity}',
                              style: const TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: AppColors.primaryDark,
                              ),
                            ),
                          ],
                        ),
                        Text(
                          '₹ $totalAmount',
                          style: const TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.w900,
                            color: AppColors.primary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),

                  const Text(
                    'CHOOSE PAYMENT MODE',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      color: AppColors.textSecondary,
                      letterSpacing: 0.5,
                    ),
                  ),
                  const SizedBox(height: 12),

                  // 1. UPI Option
                  _buildPaymentMethodOption(
                    title: 'UPI (GPay / PhonePe / Paytm)',
                    subtitle: 'Instant auto-confirm payment',
                    icon: Icons.flash_on,
                    value: 'UPI',
                    selectedValue: selectedPaymentMethod,
                    onTap: () => setModalState(() => selectedPaymentMethod = 'UPI'),
                  ),
                  const SizedBox(height: 10),

                  // 2. Card / NetBanking Option
                  _buildPaymentMethodOption(
                    title: 'Credit / Debit Card / NetBanking',
                    subtitle: 'All major cards supported',
                    icon: Icons.credit_card,
                    value: 'CARD',
                    selectedValue: selectedPaymentMethod,
                    onTap: () => setModalState(() => selectedPaymentMethod = 'CARD'),
                  ),
                  const SizedBox(height: 10),

                  // 3. Cash on Delivery Option
                  _buildPaymentMethodOption(
                    title: 'Cash on Delivery (Pay at Doorstep)',
                    subtitle: 'Pay with Cash or UPI when cylinder is delivered',
                    icon: Icons.payments_outlined,
                    value: 'COD',
                    selectedValue: selectedPaymentMethod,
                    onTap: () => setModalState(() => selectedPaymentMethod = 'COD'),
                  ),
                  const SizedBox(height: 24),

                  // Pay & Confirm Booking Button
                  SizedBox(
                    width: double.infinity,
                    height: 54,
                    child: ElevatedButton(
                      onPressed: provider.isLoading
                          ? null
                          : () => _executeBookingAndRedirect(modalCtx, selectedPaymentMethod),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: AppColors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      child: provider.isLoading
                          ? const CircularProgressIndicator(color: Colors.white)
                          : Text(
                              selectedPaymentMethod == 'COD'
                                  ? 'CONFIRM BOOKING (₹ $totalAmount)'
                                  : 'PAY ₹ $totalAmount & BOOK NOW',
                              style: const TextStyle(
                                fontSize: 15,
                                fontWeight: FontWeight.w900,
                              ),
                            ),
                    ),
                  ),
                  const SizedBox(height: 12),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildPaymentMethodOption({
    required String title,
    required String subtitle,
    required IconData icon,
    required String value,
    required String selectedValue,
    required VoidCallback onTap,
  }) {
    final isSelected = value == selectedValue;
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primarySurface : AppColors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: isSelected ? AppColors.primary : AppColors.divider,
            width: isSelected ? 2 : 1,
          ),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: isSelected ? AppColors.primary : Colors.grey.shade100,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(
                icon,
                color: isSelected ? Colors.white : AppColors.primaryDark,
                size: 20,
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
                      color: AppColors.primaryDark,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: const TextStyle(
                      fontSize: 11,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              isSelected ? Icons.radio_button_checked : Icons.radio_button_off,
              color: isSelected ? AppColors.primary : Colors.grey,
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _executeBookingAndRedirect(BuildContext modalCtx, String paymentMethod) async {
    final provider = context.read<CylinderProvider>();
    final bookingProvider = context.read<BookingProvider>();
    final user = context.read<AuthProvider>().user;
    final nav = Navigator.of(context);
    final modalNav = Navigator.of(modalCtx);
    final messenger = ScaffoldMessenger.of(context);

    final isPaid = paymentMethod != 'COD';
    final pStatus = isPaid ? 'PAID' : 'PENDING';

    final String cityVal = _selectedCity ?? 'Coimbatore';
    final String dateVal = _selectedDate != null
        ? DateFormat('yyyy-MM-dd').format(_selectedDate!)
        : DateFormat('yyyy-MM-dd').format(DateTime.now().add(const Duration(days: 1)));
    final String slotVal = _selectedTimeSlot ?? '10:00 AM - 12:00 PM';

    final success = await provider.bookCylinder(
      customerId: user?.consumerId ?? user?.id ?? 'GUEST-${DateTime.now().millisecondsSinceEpoch}',
      customerName: _nameController.text.isNotEmpty ? _nameController.text : (user?.name ?? 'Guest Customer'),
      mobileNumber: _mobileController.text.isNotEmpty ? _mobileController.text : (user?.mobile ?? '9876543210'),
      email: _emailController.text.isNotEmpty ? _emailController.text : (user?.email ?? 'customer@aazhyorin.com'),
      address: _addressController.text.isNotEmpty ? _addressController.text : '123 Main Street',
      city: cityVal,
      pincode: _pincodeController.text.isNotEmpty ? _pincodeController.text : '641001',
      deliveryDate: dateVal,
      timeSlot: slotVal,
      paymentMethod: paymentMethod,
      paymentStatus: pStatus,
    );

    if (!mounted) return;

    if (success) {
      modalNav.pop(); // Close payment modal
      bookingProvider.fetchAllData();

      // Trigger Inside & Outside Notification & Backend Live Data
      AppNotificationService.notifyGasBooking(
        cylinderName: provider.selectedCylinder?.name ?? '${provider.selectedCylinder?.size.toUpperCase() ?? ''} Cylinder',
        deliveryDate: dateVal,
        timeSlot: slotVal,
      );
      if (isPaid) {
        AppNotificationService.notifyPayment(
          amount: provider.total,
          paymentMethod: paymentMethod,
        );
      }

      messenger.showSnackBar(
        SnackBar(
          content: Text(
            isPaid
                ? 'Payment Successful! Booking created and saved.'
                : 'Booking Received! Pay cash upon delivery.',
          ),
          backgroundColor: AppColors.primary,
          duration: const Duration(seconds: 3),
        ),
      );

      // Redirect directly to My Bookings History Screen (matching exact website flow!)
      nav.pushNamedAndRemoveUntil(
        AppRoutes.bookings,
        (route) => route.isFirst,
      );
    } else {
      modalNav.pop();
      messenger.showSnackBar(
        const SnackBar(content: Text('Failed to complete booking. Please try again.')),
      );
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _mobileController.dispose();
    _emailController.dispose();
    _addressController.dispose();
    _pincodeController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: const CustomAppBar(
        title: 'Book EcoFuel Cylinder',
      ),
      body: Consumer<CylinderProvider>(
        builder: (context, provider, _) {
          final cylinder = provider.selectedCylinder ??
              (provider.cylinders.isNotEmpty ? provider.cylinders.first : CylinderModel.demoList[1]);
          return SingleChildScrollView(
            child: Padding(
              padding: const EdgeInsets.all(AppSizes.screenPadding),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: AppColors.white,
                      borderRadius: BorderRadius.circular(16),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withValues(alpha: 0.05),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'BOOK YOUR CYLINDER',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w900,
                            color: AppColors.primaryDark,
                            letterSpacing: 0.5,
                          ),
                        ),
                        const SizedBox(height: 24),
                        
                        CustomTextField(
                          label: 'Full Name',
                          isRequired: true,
                          hint: 'Enter your full name',
                          controller: _nameController,
                        ),
                        const SizedBox(height: 20),
                        
                        Row(
                          children: [
                            Expanded(
                              child: CustomTextField(
                                label: 'Mobile Number',
                                isRequired: true,
                                hint: 'Enter mobile number',
                                controller: _mobileController,
                                keyboardType: TextInputType.phone,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 20),
                        
                        CustomTextField(
                          label: 'Email Address',
                          hint: 'Enter email address',
                          controller: _emailController,
                          keyboardType: TextInputType.emailAddress,
                        ),
                        const SizedBox(height: 20),
                        
                        CustomTextField(
                          label: 'Address',
                          isRequired: true,
                          hint: 'House / Street / Area',
                          controller: _addressController,
                          maxLines: 2,
                        ),
                        const SizedBox(height: 20),
                        
                        LayoutBuilder(
                          builder: (context, constraints) {
                            if (constraints.maxWidth < 450) {
                              return Column(
                                children: [
                                  CustomDropdown<String>(
                                    label: 'City',
                                    isRequired: true,
                                    hint: 'Select City',
                                    value: _selectedCity,
                                    items: ['Chennai', 'Coimbatore', 'Madurai']
                                        .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                        .toList(),
                                    onChanged: (v) => setState(() => _selectedCity = v),
                                  ),
                                  const SizedBox(height: 20),
                                  CustomDropdown<String>(
                                    label: 'State',
                                    isRequired: true,
                                    hint: 'Select State',
                                    value: _selectedState,
                                    items: ['Tamil Nadu', 'Kerala', 'Karnataka']
                                        .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                        .toList(),
                                    onChanged: (v) => setState(() => _selectedState = v),
                                  ),
                                ],
                              );
                            }
                            return Row(
                              children: [
                                Expanded(
                                  child: CustomDropdown<String>(
                                    label: 'City',
                                    isRequired: true,
                                    hint: 'Select City',
                                    value: _selectedCity,
                                    items: ['Chennai', 'Coimbatore', 'Madurai']
                                        .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                        .toList(),
                                    onChanged: (v) => setState(() => _selectedCity = v),
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: CustomDropdown<String>(
                                    label: 'State',
                                    isRequired: true,
                                    hint: 'Select State',
                                    value: _selectedState,
                                    items: ['Tamil Nadu', 'Kerala', 'Karnataka']
                                        .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                        .toList(),
                                    onChanged: (v) => setState(() => _selectedState = v),
                                  ),
                                ),
                              ],
                            );
                          },
                        ),
                        const SizedBox(height: 20),
                        
                        LayoutBuilder(
                          builder: (context, constraints) {
                            final cylinderList = provider.cylinders.isNotEmpty ? provider.cylinders : CylinderModel.demoList;
                            final cylinderItems = cylinderList.map((e) {
                              final label = e.name.isNotEmpty ? e.name : '${e.size.toUpperCase()} EcoFuel';
                              return DropdownMenuItem<String>(
                                value: e.id,
                                child: Text('$label - ₹${e.price.toStringAsFixed(0)}'),
                              );
                            }).toList();

                            final selectedCylinderId = cylinderItems.any((item) => item.value == cylinder.id)
                                ? cylinder.id
                                : (cylinderList.any((c) => c.size.toLowerCase() == cylinder.size.toLowerCase())
                                    ? cylinderList.firstWhere((c) => c.size.toLowerCase() == cylinder.size.toLowerCase()).id
                                    : (cylinderItems.isNotEmpty ? cylinderItems.first.value : null));

                            if (constraints.maxWidth < 450) {
                              return Column(
                                children: [
                                  CustomTextField(
                                    label: 'Pincode',
                                    isRequired: true,
                                    hint: 'Enter Pincode',
                                    controller: _pincodeController,
                                    keyboardType: TextInputType.number,
                                  ),
                                  const SizedBox(height: 20),
                                  CustomDropdown<String>(
                                    label: 'Cylinder Type',
                                    isRequired: true,
                                    hint: 'Select Type',
                                    value: selectedCylinderId,
                                    items: cylinderItems,
                                    onChanged: (id) {
                                      if (id != null) {
                                        final matches = cylinderList.where((c) => c.id == id);
                                        if (matches.isNotEmpty) {
                                          provider.selectCylinder(matches.first);
                                          setState(() {});
                                        }
                                      }
                                    },
                                  ),
                                ],
                              );
                            }
                            return Row(
                              children: [
                                Expanded(
                                  child: CustomTextField(
                                    label: 'Pincode',
                                    isRequired: true,
                                    hint: 'Enter Pincode',
                                    controller: _pincodeController,
                                    keyboardType: TextInputType.number,
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: CustomDropdown<String>(
                                    label: 'Cylinder Type',
                                    isRequired: true,
                                    hint: 'Select Type',
                                    value: selectedCylinderId,
                                    items: cylinderItems,
                                    onChanged: (id) {
                                      if (id != null) {
                                        final matches = cylinderList.where((c) => c.id == id);
                                        if (matches.isNotEmpty) {
                                          provider.selectCylinder(matches.first);
                                          setState(() {});
                                        }
                                      }
                                    },
                                  ),
                                ),
                              ],
                            );
                          },
                        ),
                        const SizedBox(height: 20),
                        
                        LayoutBuilder(
                          builder: (context, constraints) {
                            if (constraints.maxWidth < 450) {
                              return Column(
                                children: [
                                  CustomDropdown<int>(
                                    label: 'Quantity',
                                    isRequired: true,
                                    value: provider.quantity,
                                    items: List.generate(5, (index) => index + 1)
                                        .map((e) => DropdownMenuItem(value: e, child: Text(e.toString())))
                                        .toList(),
                                    onChanged: (v) {
                                      if (v != null) provider.setQuantity(v);
                                    },
                                  ),
                                  const SizedBox(height: 20),
                                  _buildDatePicker(context),
                                ],
                              );
                            }
                            return Row(
                              children: [
                                Expanded(
                                  child: CustomDropdown<int>(
                                    label: 'Quantity',
                                    isRequired: true,
                                    value: provider.quantity,
                                    items: List.generate(5, (index) => index + 1)
                                        .map((e) => DropdownMenuItem(value: e, child: Text(e.toString())))
                                        .toList(),
                                    onChanged: (v) {
                                      if (v != null) provider.setQuantity(v);
                                    },
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  flex: 2,
                                  child: _buildDatePicker(context),
                                ),
                              ],
                            );
                          },
                        ),
                        const SizedBox(height: 20),
                        
                        CustomDropdown<String>(
                          label: 'Preferred Time Slot',
                          isRequired: true,
                          hint: 'Select Time Slot',
                          value: _selectedTimeSlot,
                          items: ['10:00 AM - 12:00 PM', '12:00 PM - 02:00 PM', '02:00 PM - 04:00 PM']
                              .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                              .toList(),
                          onChanged: (v) => setState(() => _selectedTimeSlot = v),
                        ),
                        
                        const SizedBox(height: 24),
                        
                        Row(
                          children: [
                            SizedBox(
                              width: 24,
                              height: 24,
                              child: Checkbox(
                                value: _agreeToTerms,
                                activeColor: AppColors.primary,
                                onChanged: (v) => setState(() => _agreeToTerms = v ?? false),
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: RichText(
                                text: TextSpan(
                                  text: 'I agree to the ',
                                  style: const TextStyle(fontSize: 13, color: AppColors.textSecondary),
                                  children: [
                                    TextSpan(
                                      text: 'Terms & Conditions',
                                      style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold),
                                    ),
                                    const TextSpan(text: ' and '),
                                    TextSpan(
                                      text: 'Privacy Policy',
                                      style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  
                  const SizedBox(height: 24),
                  
                  // Order Summary
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: AppColors.primarySurface.withValues(alpha: 0.3),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppColors.primary.withValues(alpha: 0.1)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'YOUR ORDER SUMMARY',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w800,
                            color: AppColors.primaryDark,
                          ),
                        ),
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 12),
                          child: Divider(height: 1),
                        ),
                        _summaryRow('${cylinder.size.toUpperCase()} Cylinder', '₹ ${provider.subtotal.toInt()}'),
                        const SizedBox(height: 12),
                        _summaryRow('Delivery Charges', '₹ ${provider.deliveryCharge.toInt()}'),
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 16),
                          child: Divider(height: 1, thickness: 1.5),
                        ),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            const Text('Total Amount',
                                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                            Text('₹ ${provider.total.toInt()}',
                                style: const TextStyle(
                                    fontSize: 20,
                                    fontWeight: FontWeight.w900,
                                    color: AppColors.primary)),
                          ],
                        ),
                      ],
                    ),
                  ),
                  
                  const SizedBox(height: 32),
                  
                  SizedBox(
                    width: double.infinity,
                    height: 56,
                    child: ElevatedButton(
                      onPressed: (_agreeToTerms && !provider.isLoading) ? _onProceedToCheckout : null,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primaryDark,
                        foregroundColor: AppColors.white,
                        elevation: 0,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                        disabledBackgroundColor: Colors.grey.shade400,
                      ),
                      child: provider.isLoading
                          ? const CircularProgressIndicator(color: Colors.white)
                          : Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: const [
                                Text('PROCEED TO CHECKOUT',
                                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                                SizedBox(width: 8),
                                Icon(Icons.arrow_forward, size: 18),
                              ],
                            ),
                    ),
                  ),
                  const SizedBox(height: 40),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildDatePicker(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        RichText(
          text: const TextSpan(
            text: 'Preferred Delivery Date',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: AppColors.textPrimary,
            ),
            children: [
              TextSpan(text: ' *', style: TextStyle(color: Colors.red)),
            ],
          ),
        ),
        const SizedBox(height: 8),
        GestureDetector(
          onTap: () async {
            final date = await showDatePicker(
              context: context,
              initialDate: DateTime.now().add(const Duration(days: 2)),
              firstDate: DateTime.now(),
              lastDate: DateTime.now().add(const Duration(days: 30)),
            );
            if (date != null) setState(() => _selectedDate = date);
          },
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            decoration: BoxDecoration(
              color: AppColors.white,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.divider),
            ),
            child: Row(
              children: [
                Text(
                  _selectedDate != null
                      ? DateFormat('dd-MM-yyyy').format(_selectedDate!)
                      : 'Select Date',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                    color: _selectedDate != null ? AppColors.textPrimary : AppColors.textHint,
                  ),
                ),
                const Spacer(),
                const Icon(Icons.calendar_today, size: 18, color: AppColors.textHint),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _summaryRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label,
            style: const TextStyle(
                fontSize: 14, color: AppColors.textSecondary, fontWeight: FontWeight.w500)),
        Text(value,
            style: const TextStyle(
                fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
      ],
    );
  }
}
