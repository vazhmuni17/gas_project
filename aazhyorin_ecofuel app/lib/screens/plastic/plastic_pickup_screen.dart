import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/custom_text_field.dart';
import '../../widgets/custom_dropdown.dart';
import '../../providers/auth_provider.dart';
import '../../providers/pickup_provider.dart';
import '../../app/routes.dart';
import '../../services/app_notification_service.dart';

class PlasticPickupScreen extends StatefulWidget {
  final bool embedded;
  const PlasticPickupScreen({super.key, this.embedded = false});

  @override
  State<PlasticPickupScreen> createState() => _PlasticPickupScreenState();
}

class _PlasticPickupScreenState extends State<PlasticPickupScreen> {
  DateTime? _selectedDate;
  String? _selectedTime;
  String? _selectedWasteType;
  String? _selectedWeight;
  String? _selectedCity;
  String? _selectedState;

  final _nameController = TextEditingController();
  final _mobileController = TextEditingController();
  final _emailController = TextEditingController();
  final _addressController = TextEditingController();
  final _pincodeController = TextEditingController();

  final _times = [
    '10:00 AM - 12:00 PM',
    '12:00 PM - 02:00 PM',
    '02:00 PM - 04:00 PM',
    '04:00 PM - 06:00 PM',
  ];
  final _wasteTypes = [
    'PET Bottles (Clean)',
    'Plastic Containers',
    'Milk Pouches',
    'Other Plastic',
  ];
  final _weights = [
    '0 - 5 Kg',
    '5 - 10 Kg',
    '10 - 20 Kg',
    'Above 20 Kg',
  ];

  @override
  void dispose() {
    _nameController.dispose();
    _mobileController.dispose();
    _emailController.dispose();
    _addressController.dispose();
    _pincodeController.dispose();
    super.dispose();
  }

  void _onConfirmPickup() async {
    if (_nameController.text.isEmpty ||
        _mobileController.text.isEmpty ||
        _addressController.text.isEmpty ||
        _selectedCity == null ||
        _selectedWasteType == null ||
        _selectedDate == null ||
        _selectedTime == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please fill all mandatory fields')),
      );
      return;
    }

    final provider = context.read<PickupProvider>();
    final user = context.read<AuthProvider>().user;

    final success = await provider.createPickupRequest(
      customerId: user?.id ?? 'GUEST-${DateTime.now().millisecondsSinceEpoch}',
      customerName: _nameController.text,
      mobileNumber: _mobileController.text,
      email: _emailController.text,
      address: _addressController.text,
      city: _selectedCity!,
      pincode: _pincodeController.text,
      typeOfWaste: _selectedWasteType!,
      approxWeight: _selectedWeight ?? 'Not Specified',
      preferredDate: DateFormat('yyyy-MM-dd').format(_selectedDate!),
      preferredTime: _selectedTime!,
    );

    if (success && mounted) {
      AppNotificationService.notifyPlasticPickup(
        pickupDate: DateFormat('dd MMM yyyy').format(_selectedDate!),
        timeSlot: _selectedTime,
        address: _addressController.text,
      );
      Navigator.pushReplacementNamed(context, AppRoutes.pickupSuccess);
    } else if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to schedule pickup. Please try again.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: widget.embedded ? null : const CustomAppBar(title: 'Plastic Pickup'),
      body: Consumer<PickupProvider>(
        builder: (context, provider, _) {
          return SingleChildScrollView(
            padding: const EdgeInsets.all(AppSizes.screenPadding),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (widget.embedded) ...[
                  const SizedBox(height: 8),
                  const Text(
                    'Plastic Pickup',
                    style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
                  ),
                  const SizedBox(height: AppSizes.lg),
                ],
                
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
                        'PICKUP BOOKING DETAILS',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w900,
                          color: AppColors.primaryDark,
                        ),
                      ),
                      const SizedBox(height: 24),
                      
                      LayoutBuilder(
                        builder: (context, constraints) {
                          if (constraints.maxWidth < 450) {
                            return Column(
                              children: [
                                CustomTextField(
                                  label: 'Full Name',
                                  isRequired: true,
                                  hint: 'Enter your name',
                                  controller: _nameController,
                                ),
                                const SizedBox(height: 20),
                                CustomTextField(
                                  label: 'Mobile Number',
                                  isRequired: true,
                                  hint: 'Enter mobile',
                                  controller: _mobileController,
                                  keyboardType: TextInputType.phone,
                                ),
                              ],
                            );
                          }
                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(
                                child: CustomTextField(
                                  label: 'Full Name',
                                  isRequired: true,
                                  hint: 'Enter your name',
                                  controller: _nameController,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: CustomTextField(
                                  label: 'Mobile Number',
                                  isRequired: true,
                                  hint: 'Enter mobile',
                                  controller: _mobileController,
                                  keyboardType: TextInputType.phone,
                                ),
                              ),
                            ],
                          );
                        },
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
                        label: 'Pickup Address',
                        isRequired: true,
                        hint: 'Flat No, Street, Area',
                        controller: _addressController,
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
                            crossAxisAlignment: CrossAxisAlignment.start,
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
                      
                      CustomTextField(
                        label: 'Pincode',
                        isRequired: true,
                        hint: 'Enter Pincode',
                        controller: _pincodeController,
                        keyboardType: TextInputType.number,
                      ),
                      const SizedBox(height: 20),
                      
                      LayoutBuilder(
                        builder: (context, constraints) {
                          if (constraints.maxWidth < 450) {
                            return Column(
                              children: [
                                CustomDropdown<String>(
                                  label: 'Type of Waste',
                                  isRequired: true,
                                  hint: 'Select Type',
                                  value: _selectedWasteType,
                                  items: _wasteTypes
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _selectedWasteType = v),
                                ),
                                const SizedBox(height: 20),
                                CustomDropdown<String>(
                                  label: 'Approx. Weight',
                                  isRequired: true,
                                  hint: 'Select Weight',
                                  value: _selectedWeight,
                                  items: _weights
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _selectedWeight = v),
                                ),
                              ],
                            );
                          }
                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(
                                child: CustomDropdown<String>(
                                  label: 'Type of Waste',
                                  isRequired: true,
                                  hint: 'Select Type',
                                  value: _selectedWasteType,
                                  items: _wasteTypes
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _selectedWasteType = v),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: CustomDropdown<String>(
                                  label: 'Approx. Weight',
                                  isRequired: true,
                                  hint: 'Select Weight',
                                  value: _selectedWeight,
                                  items: _weights
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _selectedWeight = v),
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
                                _buildDatePicker(context),
                                const SizedBox(height: 20),
                                CustomDropdown<String>(
                                  label: 'Preferred Time',
                                  isRequired: true,
                                  hint: 'Select Slot',
                                  value: _selectedTime,
                                  items: _times
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _selectedTime = v),
                                ),
                              ],
                            );
                          }
                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(
                                child: _buildDatePicker(context),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: CustomDropdown<String>(
                                  label: 'Preferred Time',
                                  isRequired: true,
                                  hint: 'Select Slot',
                                  value: _selectedTime,
                                  items: _times
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _selectedTime = v),
                                ),
                              ),
                            ],
                          );
                        },
                      ),
                      const SizedBox(height: 24),
                      
                      const Text(
                        'UPLOAD PLASTIC IMAGE (OPTIONAL)',
                        style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
                      ),
                      const SizedBox(height: 12),
                      Container(
                        width: double.infinity,
                        height: 120,
                        decoration: BoxDecoration(
                          color: Colors.grey.shade50,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.divider, style: BorderStyle.solid),
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.cloud_upload_outlined, color: AppColors.primary, size: 32),
                            const SizedBox(height: 8),
                            const Text(
                              'Click to upload / take a photo',
                              style: TextStyle(fontSize: 12, color: AppColors.textSecondary, fontWeight: FontWeight.w500),
                            ),
                          ],
                        ),
                      ),
                      
                      const SizedBox(height: 32),
                      
                      SizedBox(
                        width: double.infinity,
                        height: 54,
                        child: ElevatedButton(
                          onPressed: provider.isLoading ? null : _onConfirmPickup,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFFFFC107), // Golden yellow
                            foregroundColor: AppColors.primaryDark,
                            elevation: 0,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                          ),
                          child: provider.isLoading
                              ? const CircularProgressIndicator(color: AppColors.primaryDark)
                              : FittedBox(
                                  fit: BoxFit.scaleDown,
                                  child: Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: const [
                                      Icon(Icons.local_shipping_outlined, size: 20),
                                      SizedBox(width: 8),
                                      Text(
                                        'CONFIRM PICKUP BOOKING',
                                        style: TextStyle(fontSize: 14, fontWeight: FontWeight.w900),
                                      ),
                                      SizedBox(width: 6),
                                      Icon(Icons.arrow_forward, size: 16),
                                    ],
                                  ),
                                ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 40),
              ],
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
            text: 'Preferred Date',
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
              initialDate: DateTime.now().add(const Duration(days: 1)),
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
                      : 'dd-mm-yyyy',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                    color: _selectedDate != null ? AppColors.textPrimary : AppColors.textHint,
                  ),
                ),
                const Spacer(),
                const Icon(Icons.calendar_today, size: 16, color: AppColors.textHint),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
