import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/custom_text_field.dart';
import '../../widgets/custom_dropdown.dart';
import '../../providers/auth_provider.dart';
import '../../providers/connection_provider.dart';
import '../../app/routes.dart';
import '../../utils/file_picker_helper.dart';
import '../../services/app_notification_service.dart';

class ConnectionFormScreen extends StatefulWidget {
  const ConnectionFormScreen({super.key});

  @override
  State<ConnectionFormScreen> createState() => _ConnectionFormScreenState();
}

class _ConnectionFormScreenState extends State<ConnectionFormScreen> {
  // Section 1: Personal
  final _nameController = TextEditingController();
  final _mobileController = TextEditingController();
  final _emailController = TextEditingController();
  DateTime? _dob;
  String? _gender;

  // Section 2: Address
  final _houseController = TextEditingController();
  final _streetController = TextEditingController();
  final _areaController = TextEditingController();
  final _landmarkController = TextEditingController();
  final _pincodeController = TextEditingController();
  String? _selectedCity;
  String? _selectedState;

  // Section 3: Connection
  String? _connectionType;
  String? _cylinderCount;
  String? _distributor;

  // Section 4: Documents
  String? _identityProofName;
  String? _addressProofName;
  String? _photoName;

  @override
  void dispose() {
    _nameController.dispose();
    _mobileController.dispose();
    _emailController.dispose();
    _houseController.dispose();
    _streetController.dispose();
    _areaController.dispose();
    _landmarkController.dispose();
    _pincodeController.dispose();
    super.dispose();
  }

  /// Opens the native OS file browser (web: dart:html; mobile: stub).
  void _pickDocument(String docType) async {
    final String accept;
    if (docType == 'PASSPORT SIZE PHOTOGRAPH') {
      accept = '.jpg,.jpeg,.png';
    } else {
      accept = '.pdf,.jpg,.jpeg,.png';
    }

    final fileName = await pickFileFromDevice(accept: accept);
    if (fileName != null && mounted) {
      setState(() {
        if (docType == 'IDENTITY PROOF') _identityProofName = fileName;
        if (docType == 'ADDRESS PROOF') _addressProofName = fileName;
        if (docType == 'PASSPORT SIZE PHOTOGRAPH') _photoName = fileName;
      });
    }
  }

  void _onSubmitApplication() async {
    if (_nameController.text.isEmpty ||
        _mobileController.text.isEmpty ||
        _houseController.text.isEmpty ||
        _areaController.text.isEmpty ||
        _selectedCity == null ||
        _connectionType == null ||
        _cylinderCount == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please fill all mandatory fields')),
      );
      return;
    }

    final provider = context.read<ConnectionProvider>();
    final user = context.read<AuthProvider>().user;

    final String resolvedEmail = _emailController.text.trim().isNotEmpty
        ? _emailController.text.trim()
        : (user?.email?.trim().isNotEmpty == true
            ? user!.email!.trim()
            : 'applicant@aazhyorin.com');
    final String resolvedPhone = _mobileController.text.trim().isNotEmpty
        ? _mobileController.text.trim()
        : (user?.mobile?.trim().isNotEmpty == true
            ? user!.mobile!.trim()
            : '9876543210');
    final String resolvedName = _nameController.text.trim().isNotEmpty
        ? _nameController.text.trim()
        : (user?.name?.trim().isNotEmpty == true
            ? user!.name!.trim()
            : 'EcoFuel Applicant');
    final String resolvedAddress = [
      _houseController.text.trim(),
      _streetController.text.trim(),
      _areaController.text.trim(),
    ].where((s) => s.isNotEmpty).join(', ');
    final String resolvedType = _connectionType?.toUpperCase() == 'COMMERCIAL'
        ? 'COMMERCIAL'
        : 'DOMESTIC';
    final int resolvedCylCount = int.tryParse(
            _cylinderCount?.replaceAll(RegExp(r'[^0-9]'), '') ?? '1') ??
        1;

    final success = await provider.submitApplication({
      'applicantName': resolvedName,
      'customerName': resolvedName,
      'name': resolvedName,
      'phone': resolvedPhone,
      'mobileNumber': resolvedPhone,
      'email': resolvedEmail,
      'address': resolvedAddress.isNotEmpty ? resolvedAddress : 'Coimbatore, Tamil Nadu',
      'addressLine1': resolvedAddress.isNotEmpty ? resolvedAddress : 'Coimbatore, Tamil Nadu',
      'city': _selectedCity ?? 'Coimbatore',
      'district': _selectedCity ?? 'Coimbatore',
      'state': _selectedState ?? 'Tamil Nadu',
      'pincode': _pincodeController.text.trim().isNotEmpty ? _pincodeController.text.trim() : '641001',
      'customerType': resolvedType,
      'connectionType': resolvedType,
      'cylinderQuantity': resolvedCylCount,
      'cylinderCapacity': '14.2 KG',
      'status': 'SUBMITTED',
      'source': 'MOBILE_APP',
      'distributor': _distributor ?? 'Coimbatore Central Distributor',
      if (_dob != null) 'dob': DateFormat('yyyy-MM-dd').format(_dob!),
      if (_gender != null) 'gender': _gender,
      if (_landmarkController.text.trim().isNotEmpty) 'landmark': _landmarkController.text.trim(),
    });

    if (success && mounted) {
      AppNotificationService.notifyNewConnection(
        connectionType: _connectionType,
      );
      Navigator.pushReplacementNamed(context, AppRoutes.connectionSuccess);
    } else if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to submit application. Please try again.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: const CustomAppBar(title: 'New Gas Connection'),
      body: Consumer<ConnectionProvider>(
        builder: (context, provider, _) {
          return SingleChildScrollView(
            padding: const EdgeInsets.all(AppSizes.screenPadding),
            child: Column(
              children: [
                const Text(
                  'GET STARTED',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.primary, letterSpacing: 1),
                ),
                const SizedBox(height: 8),
                const Text(
                  'APPLICATION FORM',
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: AppColors.primaryDark),
                ),
                const SizedBox(height: 32),
                
                _buildSection(
                  number: 1,
                  title: 'PERSONAL INFORMATION',
                  child: Column(
                    children: [
                      CustomTextField(
                        label: 'Full Name',
                        isRequired: true,
                        hint: 'Enter your full name',
                        controller: _nameController,
                      ),
                      const SizedBox(height: 20),
                      CustomTextField(
                        label: 'Mobile Number',
                        isRequired: true,
                        hint: 'Enter mobile number',
                        controller: _mobileController,
                        keyboardType: TextInputType.phone,
                      ),
                      const SizedBox(height: 20),
                      CustomTextField(
                        label: 'Email Address',
                        hint: 'Enter email address',
                        controller: _emailController,
                        keyboardType: TextInputType.emailAddress,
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
                                  label: 'Gender',
                                  isRequired: true,
                                  hint: 'Select',
                                  value: _gender,
                                  items: ['Male', 'Female', 'Other']
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _gender = v),
                                ),
                              ],
                            );
                          }
                          return Row(
                            children: [
                              Expanded(child: _buildDatePicker(context)),
                              const SizedBox(width: 12),
                              Expanded(
                                child: CustomDropdown<String>(
                                  label: 'Gender',
                                  isRequired: true,
                                  hint: 'Select',
                                  value: _gender,
                                  items: ['Male', 'Female', 'Other']
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _gender = v),
                                ),
                              ),
                            ],
                          );
                        },
                      ),
                    ],
                  ),
                ),
                
                const SizedBox(height: 24),
                
                _buildSection(
                  number: 2,
                  title: 'ADDRESS DETAILS',
                  child: Column(
                    children: [
                      LayoutBuilder(
                        builder: (context, constraints) {
                          if (constraints.maxWidth < 450) {
                            return Column(
                              children: [
                                CustomTextField(
                                  label: 'House/Flat Number',
                                  isRequired: true,
                                  hint: 'Enter number',
                                  controller: _houseController,
                                ),
                                const SizedBox(height: 20),
                                CustomTextField(
                                  label: 'Street Address',
                                  isRequired: true,
                                  hint: 'Enter street',
                                  controller: _streetController,
                                ),
                              ],
                            );
                          }
                          return Row(
                            children: [
                              Expanded(
                                child: CustomTextField(
                                  label: 'House/Flat Number',
                                  isRequired: true,
                                  hint: 'Enter number',
                                  controller: _houseController,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: CustomTextField(
                                  label: 'Street Address',
                                  isRequired: true,
                                  hint: 'Enter street',
                                  controller: _streetController,
                                ),
                              ),
                            ],
                          );
                        },
                      ),
                      const SizedBox(height: 20),
                      CustomTextField(
                        label: 'Area/Locality',
                        isRequired: true,
                        hint: 'Enter locality',
                        controller: _areaController,
                      ),
                      const SizedBox(height: 20),
                      CustomTextField(
                        label: 'Landmark (Optional)',
                        hint: 'Enter landmark',
                        controller: _landmarkController,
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
                      CustomTextField(
                        label: 'PIN Code',
                        isRequired: true,
                        hint: 'Enter PIN Code',
                        controller: _pincodeController,
                        keyboardType: TextInputType.number,
                      ),
                    ],
                  ),
                ),
                
                const SizedBox(height: 24),
                
                _buildSection(
                  number: 3,
                  title: 'CONNECTION DETAILS',
                  child: Column(
                    children: [
                      CustomDropdown<String>(
                        label: 'Connection Type',
                        isRequired: true,
                        hint: 'Select Type',
                        value: _connectionType,
                        items: ['Domestic', 'Commercial']
                            .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                            .toList(),
                        onChanged: (v) => setState(() => _connectionType = v),
                      ),
                      const SizedBox(height: 20),
                      LayoutBuilder(
                        builder: (context, constraints) {
                          if (constraints.maxWidth < 450) {
                            return Column(
                              children: [
                                CustomDropdown<String>(
                                  label: 'Number of Cylinders',
                                  isRequired: true,
                                  value: _cylinderCount,
                                  items: ['1 Cylinder', '2 Cylinders']
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _cylinderCount = v),
                                ),
                                const SizedBox(height: 20),
                                CustomDropdown<String>(
                                  label: 'Preferred Distributor',
                                  isRequired: true,
                                  hint: 'Select Distributor',
                                  value: _distributor,
                                  items: ['Distributor A', 'Distributor B']
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _distributor = v),
                                ),
                              ],
                            );
                          }
                          return Row(
                            children: [
                              Expanded(
                                child: CustomDropdown<String>(
                                  label: 'Number of Cylinders',
                                  isRequired: true,
                                  value: _cylinderCount,
                                  items: ['1 Cylinder', '2 Cylinders']
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _cylinderCount = v),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: CustomDropdown<String>(
                                  label: 'Preferred Distributor',
                                  isRequired: true,
                                  hint: 'Select Distributor',
                                  value: _distributor,
                                  items: ['Distributor A', 'Distributor B']
                                      .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                                      .toList(),
                                  onChanged: (v) => setState(() => _distributor = v),
                                ),
                              ),
                            ],
                          );
                        },
                      ),
                    ],
                  ),
                ),
                
                const SizedBox(height: 24),
                
                _buildSection(
                  number: 4,
                  title: 'DOCUMENT UPLOAD',
                  child: Column(
                    children: [
                      _buildUploadBox(
                        'IDENTITY PROOF',
                        true,
                        fileName: _identityProofName,
                        onTap: () => _pickDocument('IDENTITY PROOF'),
                        onRemove: () => setState(() => _identityProofName = null),
                      ),
                      const SizedBox(height: 20),
                      _buildUploadBox(
                        'ADDRESS PROOF',
                        true,
                        fileName: _addressProofName,
                        onTap: () => _pickDocument('ADDRESS PROOF'),
                        onRemove: () => setState(() => _addressProofName = null),
                      ),
                      const SizedBox(height: 20),
                      _buildUploadBox(
                        'PASSPORT SIZE PHOTOGRAPH',
                        true,
                        fileName: _photoName,
                        onTap: () => _pickDocument('PASSPORT SIZE PHOTOGRAPH'),
                        onRemove: () => setState(() => _photoName = null),
                      ),
                    ],
                  ),
                ),
                
                const SizedBox(height: 32),
                
                SizedBox(
                  width: double.infinity,
                  height: 56,
                  child: ElevatedButton(
                    onPressed: provider.isLoading ? null : _onSubmitApplication,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primaryDark,
                      foregroundColor: AppColors.white,
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: provider.isLoading
                        ? const CircularProgressIndicator(color: Colors.white)
                        : Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: const [
                              Icon(Icons.assignment_turned_in_outlined, size: 20),
                              SizedBox(width: 10),
                              Text(
                                'APPLY FOR NEW CONNECTION',
                                style: TextStyle(fontSize: 14, fontWeight: FontWeight.w900),
                              ),
                              SizedBox(width: 8),
                              Icon(Icons.arrow_forward, size: 16),
                            ],
                          ),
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

  Widget _buildSection({required int number, required String title, required Widget child}) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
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
          Row(
            children: [
              Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(
                  color: AppColors.primarySurface,
                  shape: BoxShape.circle,
                  border: Border.all(color: AppColors.primary, width: 1),
                ),
                child: Center(
                  child: Text(
                    number.toString(),
                    style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: AppColors.primary),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Text(
                title,
                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w900, color: AppColors.primaryDark, letterSpacing: 0.5),
              ),
            ],
          ),
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 16),
            child: Divider(height: 1),
          ),
          child,
        ],
      ),
    );
  }

  Widget _buildDatePicker(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        RichText(
          text: const TextSpan(
            text: 'Date of Birth',
            style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.textPrimary),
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
              initialDate: DateTime.now().subtract(const Duration(days: 365 * 18)),
              firstDate: DateTime(1900),
              lastDate: DateTime.now(),
            );
            if (date != null) setState(() => _dob = date);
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
                  _dob != null ? DateFormat('dd-MM-yyyy').format(_dob!) : 'dd-mm-yyyy',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                    color: _dob != null ? AppColors.textPrimary : AppColors.textHint,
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

  Widget _buildUploadBox(
    String label,
    bool isRequired, {
    String? fileName,
    VoidCallback? onTap,
    VoidCallback? onRemove,
  }) {
    final hasFile = fileName != null && fileName.isNotEmpty;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        RichText(
          text: TextSpan(
            text: label,
            style: const TextStyle(
                fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
            children: [
              if (isRequired)
                const TextSpan(text: ' *', style: TextStyle(color: Colors.red)),
            ],
          ),
        ),
        const SizedBox(height: 10),
        GestureDetector(
          onTap: hasFile ? null : onTap,
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 20),
            decoration: BoxDecoration(
              color: hasFile
                  ? AppColors.primarySurface
                  : Colors.grey.shade50,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: hasFile ? AppColors.primary : AppColors.divider,
                width: hasFile ? 1.5 : 1,
              ),
            ),
            child: hasFile
                ? Row(
                    children: [
                      const Icon(Icons.insert_drive_file_outlined,
                          color: AppColors.primary, size: 22),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          fileName,
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: AppColors.primary,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      GestureDetector(
                        onTap: onRemove,
                        child: Container(
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(
                            color: AppColors.error.withValues(alpha: 0.1),
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(Icons.close,
                              size: 14, color: AppColors.error),
                        ),
                      ),
                    ],
                  )
                : Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.cloud_upload_outlined,
                          color: AppColors.primary, size: 28),
                      const SizedBox(height: 8),
                      const Text(
                        'Tap to browse & upload',
                        style: TextStyle(
                            fontSize: 12,
                            color: AppColors.primary,
                            fontWeight: FontWeight.w600),
                      ),
                      const SizedBox(height: 4),
                      const Text(
                        'Supports PDF, JPG, PNG (Max 5MB)',
                        style:
                            TextStyle(fontSize: 10, color: AppColors.textHint),
                      ),
                    ],
                  ),
          ),
        ),
      ],
    );
  }
}
