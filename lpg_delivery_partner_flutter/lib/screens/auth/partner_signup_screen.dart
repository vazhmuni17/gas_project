import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';
import '../../core/app_theme.dart';
import '../../services/api_service.dart';
import '../../widgets/common_widgets.dart';
import 'login_screen.dart';

class PartnerSignUpScreen extends StatefulWidget {
  const PartnerSignUpScreen({super.key});

  @override
  State<PartnerSignUpScreen> createState() => _PartnerSignUpScreenState();
}

class _PartnerSignUpScreenState extends State<PartnerSignUpScreen> {
  final _formKey = GlobalKey<FormState>();
  final ImagePicker _picker = ImagePicker();
  int _currentStep = 1;
  bool _submitting = false;
  bool _obscurePassword = true;
  bool _obscureConfirmPassword = true;

  // Document Uploads
  Uint8List? _driverPhotoBytes;
  String? _driverPhotoName;
  String? _driverPhotoUrl;
  bool _uploadingDriverPhoto = false;

  Uint8List? _licenseBytes;
  String? _licenseName;
  String? _licenseUrl;
  bool _uploadingLicense = false;

  Uint8List? _rcBytes;
  String? _rcName;
  String? _rcUrl;
  bool _uploadingRc = false;

  Uint8List? _aadhaarBytes;
  String? _aadhaarName;
  String? _aadhaarUrl;
  bool _uploadingAadhaar = false;

  // Controllers
  final _nameController = TextEditingController();
  final _mobileController = TextEditingController();
  final _emailController = TextEditingController();
  final _dobController = TextEditingController();
  final _pincodeController = TextEditingController();
  final _addressController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();

  // Step 2 & 3 Controllers
  final _vehicleController = TextEditingController();
  final _licenseController = TextEditingController();
  final _aadhaarController = TextEditingController();

  // Dropdown selections
  String? _selectedGender;
  String? _selectedCity;
  String? _selectedArea;

  // Dynamic Service Area State
  bool _loadingAreas = false;
  List<String> _availableCities = [];
  Map<String, List<Map<String, dynamic>>> _cityAreasMap = {};

  @override
  void initState() {
    super.initState();
    _loadingAreas = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadServiceAreas();
    });
  }

  Future<void> _loadServiceAreas() async {
    if (mounted) setState(() => _loadingAreas = true);
    List<Map<String, dynamic>> areas = [];
    try {
      areas = await ApiService.fetchServiceAreas().timeout(const Duration(seconds: 5));
    } catch (e) {
      debugPrint('Failed to fetch service areas from backend: $e');
    }

    if (!mounted) return;

    final activeAreas = areas.where((a) {
      final st = (a['status'] ?? 'Active').toString().toLowerCase();
      return st == 'active';
    }).toList();

    final Map<String, List<Map<String, dynamic>>> byCity = {};
    final Set<String> citySet = {};

    for (final area in activeAreas) {
      final cityName = (area['city'] ?? '').toString().trim();
      if (cityName.isEmpty) continue;
      citySet.add(cityName);
      final key = cityName.toLowerCase();
      byCity.putIfAbsent(key, () => []);
      byCity[key]!.add(area);
    }

    final sortedCities = citySet.toList()..sort();

    setState(() {
      _availableCities = sortedCities;
      _cityAreasMap = byCity;
      _loadingAreas = false;

      if (_selectedCity != null && !_availableCities.contains(_selectedCity)) {
        _selectedCity = null;
        _selectedArea = null;
      }
    });
  }

  List<Map<String, dynamic>> _getAreasForCity(String? city) {
    if (city == null || city.trim().isEmpty) return [];
    return _cityAreasMap[city.trim().toLowerCase()] ?? [];
  }

  @override
  void dispose() {
    _nameController.dispose();
    _mobileController.dispose();
    _emailController.dispose();
    _dobController.dispose();
    _pincodeController.dispose();
    _addressController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    _vehicleController.dispose();
    _licenseController.dispose();
    _aadhaarController.dispose();
    super.dispose();
  }

  Future<void> _selectDate(BuildContext context) async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: DateTime(1995, 5, 12),
      firstDate: DateTime(1960),
      lastDate: DateTime(DateTime.now().year - 18, DateTime.now().month, DateTime.now().day),
    );
    if (picked != null) {
      setState(() {
        _dobController.text = "${picked.day.toString().padLeft(2, '0')}/${picked.month.toString().padLeft(2, '0')}/${picked.year}";
      });
    }
  }

  Future<void> _pickAndUploadDriverPhoto({ImageSource source = ImageSource.gallery}) async {
    try {
      XFile? picked;
      try {
        picked = await _picker.pickImage(
          source: source,
          maxWidth: 1024,
          maxHeight: 1024,
          imageQuality: 85,
        );
      } catch (err) {
        debugPrint('Camera error, falling back to gallery: $err');
        if (source == ImageSource.camera) {
          picked = await _picker.pickImage(
            source: ImageSource.gallery,
            maxWidth: 1024,
            maxHeight: 1024,
            imageQuality: 85,
          );
        }
      }
      if (picked == null) return;
      final bytes = await picked.readAsBytes();
      final mime = picked.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      final safeName = picked.name.isNotEmpty ? picked.name : 'driver_photo.jpg';
      final dataUri = 'data:$mime;base64,${base64Encode(bytes)}';

      setState(() {
        _driverPhotoBytes = bytes;
        _driverPhotoName = safeName;
        _driverPhotoUrl = dataUri;
        _uploadingDriverPhoto = false;
      });
      showAppMessage(context, 'Driver photo uploaded successfully.');

      if (!kIsWeb) {
        ApiService.uploadImage(bytes: bytes, filename: safeName).then((url) {
          if (mounted && url.isNotEmpty) {
            setState(() => _driverPhotoUrl = url);
          }
        }).catchError((_) {});
      }
    } catch (e) {
      if (mounted) {
        setState(() => _uploadingDriverPhoto = false);
        showAppMessage(context, 'Failed to upload photo: $e');
      }
    } finally {
      if (mounted && _uploadingDriverPhoto) {
        setState(() => _uploadingDriverPhoto = false);
      }
    }
  }

  Future<void> _pickAndUploadLicense({ImageSource source = ImageSource.gallery}) async {
    try {
      XFile? picked;
      try {
        picked = await _picker.pickImage(
          source: source,
          maxWidth: 1600,
          maxHeight: 1200,
          imageQuality: 85,
        );
      } catch (err) {
        debugPrint('Camera error, falling back to gallery: $err');
        if (source == ImageSource.camera) {
          picked = await _picker.pickImage(
            source: ImageSource.gallery,
            maxWidth: 1600,
            maxHeight: 1200,
            imageQuality: 85,
          );
        }
      }
      if (picked == null) return;
      final bytes = await picked.readAsBytes();
      final mime = picked.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      final safeName = picked.name.isNotEmpty ? picked.name : 'driving_license.jpg';
      final dataUri = 'data:$mime;base64,${base64Encode(bytes)}';

      setState(() {
        _licenseBytes = bytes;
        _licenseName = safeName;
        _licenseUrl = dataUri;
        _uploadingLicense = false;
      });
      showAppMessage(context, 'Driving license uploaded successfully.');

      if (!kIsWeb) {
        ApiService.uploadImage(bytes: bytes, filename: safeName).then((url) {
          if (mounted && url.isNotEmpty) {
            setState(() => _licenseUrl = url);
          }
        }).catchError((_) {});
      }
    } catch (e) {
      if (mounted) {
        setState(() => _uploadingLicense = false);
        showAppMessage(context, 'Failed to upload license: $e');
      }
    } finally {
      if (mounted && _uploadingLicense) {
        setState(() => _uploadingLicense = false);
      }
    }
  }

  Future<void> _pickAndUploadRc({ImageSource source = ImageSource.gallery}) async {
    try {
      XFile? picked;
      try {
        picked = await _picker.pickImage(
          source: source,
          maxWidth: 1600,
          maxHeight: 1200,
          imageQuality: 85,
        );
      } catch (err) {
        debugPrint('Camera error, falling back to gallery: $err');
        if (source == ImageSource.camera) {
          picked = await _picker.pickImage(
            source: ImageSource.gallery,
            maxWidth: 1600,
            maxHeight: 1200,
            imageQuality: 85,
          );
        }
      }
      if (picked == null) return;
      final bytes = await picked.readAsBytes();
      final mime = picked.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      final safeName = picked.name.isNotEmpty ? picked.name : 'vehicle_rc.jpg';
      final dataUri = 'data:$mime;base64,${base64Encode(bytes)}';

      setState(() {
        _rcBytes = bytes;
        _rcName = safeName;
        _rcUrl = dataUri;
        _uploadingRc = false;
      });
      showAppMessage(context, 'Vehicle RC uploaded successfully.');

      if (!kIsWeb) {
        ApiService.uploadImage(bytes: bytes, filename: safeName).then((url) {
          if (mounted && url.isNotEmpty) {
            setState(() => _rcUrl = url);
          }
        }).catchError((_) {});
      }
    } catch (e) {
      if (mounted) {
        setState(() => _uploadingRc = false);
        showAppMessage(context, 'Failed to upload RC: $e');
      }
    } finally {
      if (mounted && _uploadingRc) {
        setState(() => _uploadingRc = false);
      }
    }
  }

  Future<void> _pickAndUploadAadhaar({ImageSource source = ImageSource.gallery}) async {
    try {
      XFile? picked;
      try {
        picked = await _picker.pickImage(
          source: source,
          maxWidth: 1600,
          maxHeight: 1200,
          imageQuality: 85,
        );
      } catch (err) {
        debugPrint('Camera error, falling back to gallery: $err');
        if (source == ImageSource.camera) {
          picked = await _picker.pickImage(
            source: ImageSource.gallery,
            maxWidth: 1600,
            maxHeight: 1200,
            imageQuality: 85,
          );
        }
      }
      if (picked == null) return;
      final bytes = await picked.readAsBytes();
      final mime = picked.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      final safeName = picked.name.isNotEmpty ? picked.name : 'aadhaar_card.jpg';
      final dataUri = 'data:$mime;base64,${base64Encode(bytes)}';

      setState(() {
        _aadhaarBytes = bytes;
        _aadhaarName = safeName;
        _aadhaarUrl = dataUri;
        _uploadingAadhaar = false;
      });
      showAppMessage(context, 'Aadhaar Card uploaded successfully.');

      if (!kIsWeb) {
        ApiService.uploadImage(bytes: bytes, filename: safeName).then((url) {
          if (mounted && url.isNotEmpty) {
            setState(() => _aadhaarUrl = url);
          }
        }).catchError((_) {});
      }
    } catch (e) {
      if (mounted) {
        setState(() => _uploadingAadhaar = false);
        showAppMessage(context, 'Failed to upload Aadhaar: $e');
      }
    } finally {
      if (mounted && _uploadingAadhaar) {
        setState(() => _uploadingAadhaar = false);
      }
    }
  }

  bool _validateCurrentStep() {
    // Validate the visible form fields; the checks below also protect
    // later Review/Submit when earlier step widgets are no longer mounted.
    if (_currentStep == 1 || _currentStep == 2) {
      _formKey.currentState?.validate();
    }
    String? error;
    if (_currentStep == 1) {
      final mobile = _mobileController.text.trim();
      final email = _emailController.text.trim();
      final pin = _pincodeController.text.trim();
      if (_nameController.text.trim().length < 3) {
        error = 'Enter your full name (at least 3 characters).';
      } else if (!RegExp(r'^\d{10}$').hasMatch(mobile)) {
        error = 'Enter a valid 10-digit mobile number.';
      } else if (!RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(email)) {
        error = 'Enter a valid email address.';
      } else if (_dobController.text.trim().isEmpty) {
        error = 'Select your date of birth.';
      } else if (_selectedGender == null) {
        error = 'Select your gender.';
      } else if (_selectedCity == null || _selectedArea == null) {
        error = 'Select your city and area.';
      } else if (!RegExp(r'^\d{6}$').hasMatch(pin)) {
        error = 'Enter a valid 6-digit pincode.';
      } else if (_addressController.text.trim().length < 8) {
        error = 'Enter your complete street address.';
      } else if (_passwordController.text.length < 8) {
        error = 'Password must contain at least 8 characters.';
      } else if (_passwordController.text != _confirmPasswordController.text) {
        error = 'Password and confirm password do not match.';
      }
    } else if (_currentStep == 2) {
      if (_vehicleController.text.trim().isEmpty) {
        error = 'Enter your vehicle registration number.';
      } else if (_licenseController.text.trim().isEmpty) {
        error = 'Enter your driving licence number.';
      }
    } else if (_currentStep == 3) {
      if (_driverPhotoBytes == null && _driverPhotoUrl == null) {
        error = 'Please upload your driver photo.';
      } else if (_licenseBytes == null && _licenseUrl == null) {
        error = 'Please upload your driving license copy.';
      }
    }
    if (error != null) {
      showAppMessage(context, error);
      return false;
    }
    return true;
  }

  Future<void> _submitApplication() async {
    // Revalidate all required steps before submitting to the backend.
    final currentStep = _currentStep;
    for (final step in [1, 2, 3]) {
      _currentStep = step;
      if (!_validateCurrentStep()) {
        setState(() => _currentStep = step);
        return;
      }
    }
    _currentStep = currentStep;

    setState(() => _submitting = true);
    late Map<String, dynamic> response;
    try {
      response = await ApiService.submitPartnerApplication(
        fullName: _nameController.text.trim(),
        mobileNumber: _mobileController.text.trim(),
        email: _emailController.text.trim(),
        city: _selectedCity ?? '',
        area: _selectedArea,
        address: _addressController.text.trim(),
        pincode: _pincodeController.text.trim(),
        password: _passwordController.text,
        dateOfBirth: _dobController.text.trim(),
        gender: _selectedGender,
        vehicleNumber: _vehicleController.text.trim(),
        licenseNumber: _licenseController.text.trim(),
        aadhaarNumber: _aadhaarController.text.trim(),
        aadhaarUrl: _aadhaarUrl,
        photoUrl: _driverPhotoUrl,
        licenseUrl: _licenseUrl,
        rcUrl: _rcUrl,
      );
    } on ApiException catch (error) {
      if (mounted) showAppMessage(context, error.message);
      return;
    } catch (error) {
      if (mounted) showAppMessage(context, 'Submission failed: $error');
      return;
    } finally {
      if (mounted) setState(() => _submitting = false);
    }

    if (!mounted) return;
    final appNum = (response['applicationNumber'] ?? response['id'] ?? '')
        .toString()
        .trim();
    final status = (response['status'] ?? 'SUBMITTED').toString().toUpperCase();
    final approved = status == 'APPROVED' || status == 'ACTIVE';
    final backendMessage = (response['message'] ?? '').toString().trim();

    showDialog<void>(
      context: context,
      barrierDismissible: false,
      barrierColor: Colors.black.withOpacity(0.35),
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Row(
          children: [
            Icon(
              approved ? Icons.check_circle_rounded : Icons.hourglass_top_rounded,
              color: approved ? AppColors.green : Colors.orange,
              size: 28,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                approved ? 'Application Approved' : 'Application Submitted',
                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.ink),
              ),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.amber.shade50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.amber.shade200),
              ),
              child: Text(
                appNum.isEmpty
                    ? 'Application submitted successfully'
                    : 'Application Reference: $appNum',
                style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.amber, fontSize: 13),
              ),
            ),
            const SizedBox(height: 12),
            Text(
              backendMessage.isNotEmpty
                  ? backendMessage
                  : approved
                      ? 'Your delivery-partner account is approved. You can now log in.'
                      : 'Application status: $status. You can log in after Admin approval.',
              style: const TextStyle(fontSize: 13, color: AppColors.ink, height: 1.4),
            ),
          ],
        ),
        actions: [
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: AppColors.red),
            onPressed: () {
              Navigator.of(ctx).pop();
              Navigator.of(context).pushAndRemoveUntil(
                MaterialPageRoute<void>(builder: (_) => const LoginScreen()),
                (_) => false,
              );
            },
            child: const Text('Back to Login'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: Container(
          margin: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: const Color(0xFFF3F4F6),
            borderRadius: BorderRadius.circular(12),
          ),
          child: IconButton(
            icon: const Icon(Icons.arrow_back, color: AppColors.ink, size: 20),
            onPressed: () => Navigator.of(context).pop(),
          ),
        ),
        title: const Text(
          'Partner Sign Up',
          style: TextStyle(color: AppColors.ink, fontWeight: FontWeight.bold, fontSize: 18),
        ),
        centerTitle: true,
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 16),
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              border: Border.all(color: Colors.grey.shade300),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Row(
              children: const [
                Text('EN ▾', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.ink)),
              ],
            ),
          )
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        child: Form(
          key: _formKey,
          autovalidateMode: AutovalidateMode.onUserInteraction,
          child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Center(
              child: Text(
                'Fill in your details to join as a partner',
                style: TextStyle(fontSize: 13, color: AppColors.muted),
              ),
            ),
            const SizedBox(height: 20),

            // Step Indicator Bar (1. Personal Info, 2. Vehicle Info, 3. Documents, 4. Review)
            Row(
              children: [
                _StepIndicator(step: 1, label: 'Personal Info', isActive: _currentStep >= 1),
                _StepLine(isActive: _currentStep >= 2),
                _StepIndicator(step: 2, label: 'Vehicle Info', isActive: _currentStep >= 2),
                _StepLine(isActive: _currentStep >= 3),
                _StepIndicator(step: 3, label: 'Documents', isActive: _currentStep >= 3),
                _StepLine(isActive: _currentStep >= 4),
                _StepIndicator(step: 4, label: 'Review', isActive: _currentStep >= 4),
              ],
            ),

            const SizedBox(height: 24),

            if (_currentStep == 1) ...[
              // ── Personal Information Section ──
              Row(
                children: const [
                  Icon(Icons.person_outline, color: Color(0xFFED1C24), size: 20),
                  SizedBox(width: 6),
                  Text('Personal Information', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Color(0xFFED1C24))),
                ],
              ),
              const SizedBox(height: 14),

              // Full Name & Mobile Number Row
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Full Name', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
                        const SizedBox(height: 4),
                        TextFormField(
                          validator: (value) => value == null || value.trim().length < 3 ? 'Enter your full name (3+ characters)' : null,
                          controller: _nameController,
                          decoration: const InputDecoration(
                            hintText: 'Full Name',
                            prefixIcon: Icon(Icons.person_outline, size: 20, color: AppColors.muted),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Mobile Number', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
                        const SizedBox(height: 4),
                        TextFormField(
                          validator: (value) => value == null || !RegExp(r'^[0-9]{10}$').hasMatch(value) ? 'Enter exactly 10 digits' : null,
                          controller: _mobileController,
                          keyboardType: TextInputType.phone,
                          maxLength: 10,
                          inputFormatters: [
                            FilteringTextInputFormatter.digitsOnly,
                            LengthLimitingTextInputFormatter(10),
                          ],
                          decoration: const InputDecoration(
                            counterText: '', 
                            hintText: 'Mobile Number',
                            prefixIcon: Icon(Icons.phone_outlined, size: 20, color: AppColors.muted),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 14),

              // Email Address
              const Text('Email Address', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
              const SizedBox(height: 4),
              TextFormField(
                          validator: (value) => value == null || !RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(value.trim()) ? 'Enter a valid email' : null,
                controller: _emailController,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(
                  hintText: 'Email Address',
                  prefixIcon: Icon(Icons.email_outlined, size: 20, color: AppColors.muted),
                ),
              ),

              const SizedBox(height: 14),

              // Date of Birth & Gender Row
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Date of Birth', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
                        const SizedBox(height: 4),
                        TextField(
                          controller: _dobController,
                          readOnly: true,
                          onTap: () => _selectDate(context),
                          decoration: InputDecoration(
                            hintText: 'DD/MM/YYYY',
                            prefixIcon: const Icon(Icons.calendar_today_outlined, size: 18, color: AppColors.muted),
                            suffixIcon: IconButton(
                              icon: const Icon(Icons.calendar_month, size: 18, color: AppColors.muted),
                              onPressed: () => _selectDate(context),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Gender', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
                        const SizedBox(height: 4),
                        DropdownButtonFormField<String>(
                          value: _selectedGender,
                          isExpanded: true,
                          isDense: true,
                          decoration: const InputDecoration(
                            contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 12),
                            prefixIcon: Icon(Icons.person_outline, size: 18, color: AppColors.muted),
                          ),
                          items: ['Male', 'Female', 'Other']
                              .map((g) => DropdownMenuItem(value: g, child: Text(g, style: const TextStyle(fontSize: 13), overflow: TextOverflow.ellipsis)))
                              .toList(),
                          onChanged: (val) {
                            if (val != null) setState(() => _selectedGender = val);
                          },
                        ),
                      ],
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 24),

              // ── Address Information Section ──
              Row(
                children: [
                  const Icon(Icons.location_on_outlined, color: Color(0xFFED1C24), size: 20),
                  const SizedBox(width: 6),
                  const Text('Address Information', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Color(0xFFED1C24))),
                  const Spacer(),
                  if (_loadingAreas)
                    const SizedBox(
                      width: 14,
                      height: 14,
                      child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFFED1C24)),
                    )
                  else
                    InkWell(
                      borderRadius: BorderRadius.circular(12),
                      onTap: _loadServiceAreas,
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
                        child: Row(
                          children: const [
                            Icon(Icons.refresh, size: 14, color: AppColors.muted),
                            SizedBox(width: 4),
                            Text('Sync Live Areas', style: TextStyle(fontSize: 11, color: AppColors.muted, fontWeight: FontWeight.w500)),
                          ],
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 14),

              // City & Area/Zone Dropdowns Row
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('City', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
                        const SizedBox(height: 4),
                        DropdownButtonFormField<String>(
                          value: _selectedCity,
                          isExpanded: true,
                          isDense: true,
                          decoration: InputDecoration(
                            contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
                            prefixIcon: const Icon(Icons.location_city_outlined, size: 18, color: AppColors.muted),
                            hintText: _loadingAreas
                                ? 'Loading live cities...'
                                : (_availableCities.isEmpty ? 'No cities in database' : 'Select City'),
                          ),
                          items: _availableCities
                              .map((c) => DropdownMenuItem(value: c, child: Text(c, style: const TextStyle(fontSize: 13), overflow: TextOverflow.ellipsis)))
                              .toList(),
                          onChanged: (val) {
                            if (val != null && val != _selectedCity) {
                              setState(() {
                                _selectedCity = val;
                                _selectedArea = null;
                              });
                            }
                          },
                          validator: (val) => val == null || val.trim().isEmpty ? 'Select city' : null,
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Builder(
                      builder: (context) {
                        final areasInCity = _getAreasForCity(_selectedCity);
                        final areaNames = areasInCity
                            .map((a) => (a['name'] ?? a['zoneName'] ?? a['zone'] ?? '').toString().trim())
                            .where((name) => name.isNotEmpty)
                            .toSet()
                            .toList()..sort();

                        final effectiveArea = (areaNames.contains(_selectedArea)) ? _selectedArea : null;

                        return Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Area / Zone', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
                            const SizedBox(height: 4),
                            DropdownButtonFormField<String>(
                              key: ValueKey('area_dropdown_${_selectedCity ?? 'none'}'),
                              value: effectiveArea,
                              isExpanded: true,
                              isDense: true,
                              decoration: InputDecoration(
                                contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
                                prefixIcon: const Icon(Icons.map_outlined, size: 18, color: AppColors.muted),
                                hintText: _selectedCity == null
                                    ? 'Select City first'
                                    : (areaNames.isEmpty ? 'No areas for $_selectedCity' : 'Select Area / Zone'),
                              ),
                              items: areaNames
                                  .map((a) => DropdownMenuItem(value: a, child: Text(a, style: const TextStyle(fontSize: 13), overflow: TextOverflow.ellipsis)))
                                  .toList(),
                              onChanged: _selectedCity == null || areaNames.isEmpty
                                  ? null
                                  : (val) {
                                      if (val != null) {
                                        setState(() {
                                          _selectedArea = val;
                                          final matched = areasInCity.firstWhere(
                                            (item) => (item['name'] ?? '').toString().trim() == val,
                                            orElse: () => {},
                                          );
                                          final pin = matched['pincode']?.toString().trim();
                                          if (pin != null && pin.isNotEmpty && _pincodeController.text.trim().isEmpty) {
                                            _pincodeController.text = pin;
                                          }
                                        });
                                      }
                                    },
                              validator: (val) => val == null || val.trim().isEmpty ? 'Select area' : null,
                            ),
                          ],
                        );
                      },
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 14),

              // Pincode
              const Text('Pincode', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
              const SizedBox(height: 4),
              TextFormField(
                          validator: (value) => value == null || !RegExp(r'^[0-9]{6}$').hasMatch(value) ? 'Enter exactly 6 digits' : null,
                controller: _pincodeController,
                keyboardType: TextInputType.number,
                maxLength: 6,
                inputFormatters: [
                  FilteringTextInputFormatter.digitsOnly,
                  LengthLimitingTextInputFormatter(6),
                ],
                decoration: const InputDecoration(
                  counterText: '', 
                  hintText: 'Pincode',
                  prefixIcon: Icon(Icons.pin_drop_outlined, size: 20, color: AppColors.muted),
                ),
              ),

              const SizedBox(height: 14),

              // Full Address
              const Text('Full Address', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
              const SizedBox(height: 4),
              TextFormField(
                          validator: (value) => value == null || value.trim().length < 8 ? 'Enter a complete address' : null,
                controller: _addressController,
                maxLines: 2,
                decoration: const InputDecoration(
                  hintText: 'Full Street Address',
                  prefixIcon: Icon(Icons.home_outlined, size: 20, color: AppColors.muted),
                ),
              ),

              const SizedBox(height: 24),

              // ── Password & Confirm Password Section (NEWLY ADDED) ──
              Row(
                children: const [
                  Icon(Icons.lock_outline, color: Color(0xFFED1C24), size: 20),
                  SizedBox(width: 6),
                  Text('Account Security & Password', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Color(0xFFED1C24))),
                ],
              ),
              const SizedBox(height: 14),

              // Password & Confirm Password Row
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Password', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
                        const SizedBox(height: 4),
                        TextFormField(
                          validator: (value) => value == null || value.length < 8 ? 'Use at least 8 characters' : null,
                          controller: _passwordController,
                          obscureText: _obscurePassword,
                          decoration: InputDecoration(
                            hintText: 'Password',
                            prefixIcon: const Icon(Icons.lock_outline, size: 20, color: AppColors.muted),
                            suffixIcon: IconButton(
                              icon: Icon(_obscurePassword ? Icons.visibility_off_outlined : Icons.visibility_outlined, size: 18, color: AppColors.muted),
                              onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Confirm Password', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w500)),
                        const SizedBox(height: 4),
                        TextFormField(
                          validator: (value) => value != _passwordController.text ? 'Passwords do not match' : null,
                          controller: _confirmPasswordController,
                          obscureText: _obscureConfirmPassword,
                          decoration: InputDecoration(
                            hintText: 'Confirm Password',
                            prefixIcon: const Icon(Icons.lock_clock_outlined, size: 20, color: AppColors.muted),
                            suffixIcon: IconButton(
                              icon: Icon(_obscureConfirmPassword ? Icons.visibility_off_outlined : Icons.visibility_outlined, size: 18, color: AppColors.muted),
                              onPressed: () => setState(() => _obscureConfirmPassword = !_obscureConfirmPassword),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),

            ] else if (_currentStep == 2) ...[
              // ── Step 2: Vehicle Information ──
              Row(
                children: const [
                  Icon(Icons.local_shipping_outlined, color: Color(0xFFED1C24), size: 20),
                  SizedBox(width: 6),
                  Text('Vehicle & Service Details', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Color(0xFFED1C24))),
                ],
              ),
              const SizedBox(height: 14),
              TextFormField(
                          validator: (value) => value == null || value.trim().isEmpty ? 'Enter your vehicle registration' : null,
                controller: _vehicleController,
                decoration: const InputDecoration(
                  labelText: 'Vehicle Number (e.g. TN09AB1234)',
                  prefixIcon: Icon(Icons.local_shipping_outlined, color: AppColors.muted),
                ),
              ),
              const SizedBox(height: 14),
              TextFormField(
                          validator: (value) => value == null || value.trim().isEmpty ? 'Enter your driving licence number' : null,
                controller: _licenseController,
                decoration: const InputDecoration(
                  labelText: 'Driving License Number',
                  prefixIcon: Icon(Icons.badge_outlined, color: AppColors.muted),
                ),
              ),
            ] else if (_currentStep == 3) ...[
              // ── Step 3: Documents Upload ──
              Row(
                children: const [
                  Icon(Icons.file_present_outlined, color: Color(0xFFED1C24), size: 20),
                  SizedBox(width: 6),
                  Text('Document Upload & Verification', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Color(0xFFED1C24))),
                ],
              ),
              const SizedBox(height: 6),
              const Text(
                'Upload your driver photograph and driving license for identity verification and account approval.',
                style: TextStyle(fontSize: 12, color: AppColors.muted),
              ),
              const SizedBox(height: 16),

              // ── 1. Driver Photo Upload Card ──
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: _driverPhotoBytes != null ? AppColors.green : Colors.grey.shade300),
                  boxShadow: [
                    BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 8, offset: const Offset(0, 2)),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 44,
                          height: 44,
                          decoration: BoxDecoration(
                            color: _driverPhotoBytes != null ? AppColors.softGreen : AppColors.softRed,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(
                            _driverPhotoBytes != null ? Icons.verified_user_rounded : Icons.person_pin_rounded,
                            color: _driverPhotoBytes != null ? AppColors.green : AppColors.red,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  const Text(
                                    'Driver Photo',
                                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                  ),
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: _driverPhotoUrl != null
                                          ? AppColors.softGreen
                                          : _uploadingDriverPhoto
                                              ? AppColors.softOrange
                                              : AppColors.softRed,
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: Text(
                                      _driverPhotoUrl != null
                                          ? 'Uploaded ✓'
                                          : _uploadingDriverPhoto
                                              ? 'Uploading...'
                                              : 'Required',
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.bold,
                                        color: _driverPhotoUrl != null
                                            ? AppColors.green
                                            : _uploadingDriverPhoto
                                                ? AppColors.orange
                                                : AppColors.red,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 2),
                              Text(
                                _driverPhotoBytes != null
                                    ? (_driverPhotoName ?? 'Photo selected')
                                    : 'Upload a clear passport-style selfie or photo of your face',
                                style: const TextStyle(fontSize: 11, color: AppColors.muted),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    if (_driverPhotoBytes != null) ...[
                      Center(
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(14),
                          child: Image.memory(
                            _driverPhotoBytes!,
                            width: 120,
                            height: 120,
                            fit: BoxFit.cover,
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.ink,
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                            ),
                            onPressed: _uploadingDriverPhoto ? null : () => _pickAndUploadDriverPhoto(source: ImageSource.gallery),
                            icon: const Icon(Icons.refresh, size: 16),
                            label: const Text('Change Photo', style: TextStyle(fontSize: 12)),
                          ),
                          const SizedBox(width: 8),
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.red,
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                            ),
                            onPressed: () => setState(() {
                              _driverPhotoBytes = null;
                              _driverPhotoName = null;
                              _driverPhotoUrl = null;
                            }),
                            icon: const Icon(Icons.delete_outline, size: 16),
                            label: const Text('Remove', style: TextStyle(fontSize: 12)),
                          ),
                        ],
                      ),
                    ] else ...[
                      Row(
                        children: [
                          Expanded(
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFFF9FAFB),
                                foregroundColor: AppColors.ink,
                                elevation: 0,
                                side: BorderSide(color: Colors.grey.shade300),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                              ),
                              onPressed: () => _pickAndUploadDriverPhoto(source: ImageSource.gallery),
                              icon: const Icon(Icons.photo_library_outlined, size: 18),
                              label: const Text('Gallery', style: TextStyle(fontSize: 12)),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFFF9FAFB),
                                foregroundColor: AppColors.ink,
                                elevation: 0,
                                side: BorderSide(color: Colors.grey.shade300),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                              ),
                              onPressed: () => _pickAndUploadDriverPhoto(source: ImageSource.camera),
                              icon: const Icon(Icons.camera_alt_outlined, size: 18),
                              label: const Text('Camera', style: TextStyle(fontSize: 12)),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // ── 2. Driving License Upload Card ──
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: _licenseBytes != null ? AppColors.green : Colors.grey.shade300),
                  boxShadow: [
                    BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 8, offset: const Offset(0, 2)),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 44,
                          height: 44,
                          decoration: BoxDecoration(
                            color: _licenseBytes != null ? AppColors.softGreen : AppColors.softRed,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(
                            _licenseBytes != null ? Icons.verified_user_rounded : Icons.badge_outlined,
                            color: _licenseBytes != null ? AppColors.green : AppColors.red,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  const Text(
                                    'Driving License (DL)',
                                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                  ),
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: _licenseUrl != null
                                          ? AppColors.softGreen
                                          : _uploadingLicense
                                              ? AppColors.softOrange
                                              : AppColors.softRed,
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: Text(
                                      _licenseUrl != null
                                          ? 'Uploaded ✓'
                                          : _uploadingLicense
                                              ? 'Uploading...'
                                              : 'Required',
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.bold,
                                        color: _licenseUrl != null
                                            ? AppColors.green
                                            : _uploadingLicense
                                                ? AppColors.orange
                                                : AppColors.red,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 2),
                              Text(
                                _licenseController.text.isNotEmpty
                                    ? 'License No: ${_licenseController.text}'
                                    : 'Upload a photo or scanned copy of your driving license',
                                style: const TextStyle(fontSize: 11, color: AppColors.muted),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    if (_licenseBytes != null) ...[
                      ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: Image.memory(
                          _licenseBytes!,
                          height: 140,
                          width: double.infinity,
                          fit: BoxFit.cover,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.ink,
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                            ),
                            onPressed: _uploadingLicense ? null : () => _pickAndUploadLicense(source: ImageSource.gallery),
                            icon: const Icon(Icons.refresh, size: 16),
                            label: const Text('Change License Copy', style: TextStyle(fontSize: 12)),
                          ),
                          const SizedBox(width: 8),
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.red,
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                            ),
                            onPressed: () => setState(() {
                              _licenseBytes = null;
                              _licenseName = null;
                              _licenseUrl = null;
                            }),
                            icon: const Icon(Icons.delete_outline, size: 16),
                            label: const Text('Remove', style: TextStyle(fontSize: 12)),
                          ),
                        ],
                      ),
                    ] else ...[
                      Row(
                        children: [
                          Expanded(
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFFF9FAFB),
                                foregroundColor: AppColors.ink,
                                elevation: 0,
                                side: BorderSide(color: Colors.grey.shade300),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                              ),
                              onPressed: () => _pickAndUploadLicense(source: ImageSource.gallery),
                              icon: const Icon(Icons.upload_file, size: 18),
                              label: const Text('Upload DL File', style: TextStyle(fontSize: 12)),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFFF9FAFB),
                                foregroundColor: AppColors.ink,
                                elevation: 0,
                                side: BorderSide(color: Colors.grey.shade300),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                              ),
                              onPressed: () => _pickAndUploadLicense(source: ImageSource.camera),
                              icon: const Icon(Icons.camera_alt_outlined, size: 18),
                              label: const Text('Camera', style: TextStyle(fontSize: 12)),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // ── 3. Aadhaar / Government ID Document ──
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: _aadhaarBytes != null ? AppColors.green : Colors.grey.shade300),
                  boxShadow: [
                    BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 8, offset: const Offset(0, 2)),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 44,
                          height: 44,
                          decoration: BoxDecoration(
                            color: _aadhaarBytes != null ? AppColors.softGreen : AppColors.softRed,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(
                            _aadhaarBytes != null ? Icons.verified_user_rounded : Icons.credit_card_rounded,
                            color: _aadhaarBytes != null ? AppColors.green : AppColors.red,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  const Text(
                                    'Aadhaar / Government ID',
                                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                  ),
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: _aadhaarUrl != null
                                          ? AppColors.softGreen
                                          : _uploadingAadhaar
                                              ? AppColors.softOrange
                                              : AppColors.softRed,
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: Text(
                                      _aadhaarUrl != null
                                          ? 'Uploaded ✓'
                                          : _uploadingAadhaar
                                              ? 'Uploading...'
                                              : 'Required',
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.bold,
                                        color: _aadhaarUrl != null
                                            ? AppColors.green
                                            : _uploadingAadhaar
                                                ? AppColors.orange
                                                : AppColors.red,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 2),
                              Text(
                                _aadhaarBytes != null
                                    ? (_aadhaarName ?? 'Aadhaar copy attached')
                                    : 'Upload a clear front-side photo or scan of your Aadhaar card',
                                style: const TextStyle(fontSize: 11, color: AppColors.muted),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    if (_aadhaarBytes != null) ...[
                      ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: Image.memory(
                          _aadhaarBytes!,
                          height: 140,
                          width: double.infinity,
                          fit: BoxFit.cover,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.ink,
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                            ),
                            onPressed: _uploadingAadhaar ? null : () => _pickAndUploadAadhaar(source: ImageSource.gallery),
                            icon: const Icon(Icons.refresh, size: 16),
                            label: const Text('Change Aadhaar Copy', style: TextStyle(fontSize: 12)),
                          ),
                          const SizedBox(width: 8),
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.red,
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                            ),
                            onPressed: () => setState(() {
                              _aadhaarBytes = null;
                              _aadhaarName = null;
                              _aadhaarUrl = null;
                            }),
                            icon: const Icon(Icons.delete_outline, size: 16),
                            label: const Text('Remove', style: TextStyle(fontSize: 12)),
                          ),
                        ],
                      ),
                    ] else ...[
                      Row(
                        children: [
                          Expanded(
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFFF9FAFB),
                                foregroundColor: AppColors.ink,
                                elevation: 0,
                                side: BorderSide(color: Colors.grey.shade300),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                              ),
                              onPressed: () => _pickAndUploadAadhaar(source: ImageSource.gallery),
                              icon: const Icon(Icons.upload_file, size: 18),
                              label: const Text('Upload Aadhaar', style: TextStyle(fontSize: 12)),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFFF9FAFB),
                                foregroundColor: AppColors.ink,
                                elevation: 0,
                                side: BorderSide(color: Colors.grey.shade300),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                              ),
                              onPressed: () => _pickAndUploadAadhaar(source: ImageSource.camera),
                              icon: const Icon(Icons.camera_alt_outlined, size: 18),
                              label: const Text('Camera', style: TextStyle(fontSize: 12)),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // ── 4. Vehicle RC Document (Optional) ──
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: _rcBytes != null ? AppColors.green : Colors.grey.shade300),
                  boxShadow: [
                    BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 8, offset: const Offset(0, 2)),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 44,
                          height: 44,
                          decoration: BoxDecoration(
                            color: _rcBytes != null ? AppColors.softGreen : const Color(0xFFF3F4F6),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(
                            _rcBytes != null ? Icons.verified_user_rounded : Icons.directions_car_filled_outlined,
                            color: _rcBytes != null ? AppColors.green : AppColors.muted,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  const Text(
                                    'Vehicle RC Book',
                                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                  ),
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: _rcUrl != null
                                          ? AppColors.softGreen
                                          : _uploadingRc
                                              ? AppColors.softOrange
                                              : Colors.grey.shade100,
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: Text(
                                      _rcUrl != null
                                          ? 'Uploaded ✓'
                                          : _uploadingRc
                                              ? 'Uploading...'
                                              : 'Optional',
                                      style: TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.bold,
                                        color: _rcUrl != null
                                            ? AppColors.green
                                            : _uploadingRc
                                                ? AppColors.orange
                                                : AppColors.muted,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 2),
                              Text(
                                _rcBytes != null
                                    ? (_rcName ?? 'RC document attached')
                                    : _vehicleController.text.isNotEmpty
                                        ? 'Plate: ${_vehicleController.text}'
                                        : 'Upload vehicle registration certificate (optional)',
                                style: const TextStyle(fontSize: 11, color: AppColors.muted),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    if (_rcBytes != null) ...[
                      ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: Image.memory(
                          _rcBytes!,
                          height: 120,
                          width: double.infinity,
                          fit: BoxFit.cover,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.ink,
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                            ),
                            onPressed: _uploadingRc ? null : () => _pickAndUploadRc(source: ImageSource.gallery),
                            icon: const Icon(Icons.refresh, size: 16),
                            label: const Text('Change RC', style: TextStyle(fontSize: 12)),
                          ),
                          const SizedBox(width: 8),
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.red,
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                            ),
                            onPressed: () => setState(() {
                              _rcBytes = null;
                              _rcName = null;
                              _rcUrl = null;
                            }),
                            icon: const Icon(Icons.delete_outline, size: 16),
                            label: const Text('Remove', style: TextStyle(fontSize: 12)),
                          ),
                        ],
                      ),
                    ] else ...[
                      SizedBox(
                        width: double.infinity,
                        child: OutlinedButton.icon(
                          style: OutlinedButton.styleFrom(
                            foregroundColor: AppColors.ink,
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                          ),
                          onPressed: () => _pickAndUploadRc(source: ImageSource.gallery),
                          icon: const Icon(Icons.file_upload_outlined, size: 18),
                          label: const Text('Upload Vehicle RC (Optional)', style: TextStyle(fontSize: 12)),
                        ),
                      ),
                    ],
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // Verification Note
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFF9FAFB),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.grey.shade200),
                ),
                child: Row(
                  children: const [
                    Icon(Icons.shield_outlined, color: AppColors.green, size: 22),
                    SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'Your documents are encrypted and verified by Admin before granting partner access.',
                        style: TextStyle(fontSize: 11, color: AppColors.muted),
                      ),
                    ),
                  ],
                ),
              ),
            ] else ...[
              // ── Step 4: Review & Submit ──
              Row(
                children: const [
                  Icon(Icons.fact_check_outlined, color: Color(0xFFED1C24), size: 20),
                  SizedBox(width: 6),
                  Text('Review & Submit Application', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Color(0xFFED1C24))),
                ],
              ),
              const SizedBox(height: 14),
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xFFF9FAFB),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.grey.shade200),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Applicant: ${_nameController.text}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                    const SizedBox(height: 6),
                    Text('Mobile: ${_mobileController.text}'),
                    const SizedBox(height: 4),
                    Text('Email: ${_emailController.text}'),
                    const SizedBox(height: 4),
                    Text('DOB / Gender: ${_dobController.text} ($_selectedGender)'),
                    const SizedBox(height: 4),
                    Text('City / Zone: $_selectedCity ($_selectedArea) - ${_pincodeController.text}'),
                    const SizedBox(height: 4),
                    Text('Full Address: ${_addressController.text}'),
                    const SizedBox(height: 4),
                    Text('Vehicle Plate: ${_vehicleController.text}'),
                    const SizedBox(height: 4),
                    Text('License No: ${_licenseController.text}'),
                    const Divider(height: 20),
                    const Text('Uploaded Documents:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Icon(
                          _driverPhotoBytes != null ? Icons.check_circle : Icons.warning_amber_rounded,
                          size: 16,
                          color: _driverPhotoBytes != null ? AppColors.green : AppColors.orange,
                        ),
                        const SizedBox(width: 6),
                        Text(
                          'Driver Photo: ${_driverPhotoBytes != null ? 'Attached ✓' : 'Not attached'}',
                          style: TextStyle(
                            fontSize: 12,
                            color: _driverPhotoBytes != null ? AppColors.green : AppColors.muted,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Icon(
                          _licenseBytes != null ? Icons.check_circle : Icons.warning_amber_rounded,
                          size: 16,
                          color: _licenseBytes != null ? AppColors.green : AppColors.orange,
                        ),
                        const SizedBox(width: 6),
                        Text(
                          'Driving License: ${_licenseBytes != null ? 'Attached ✓' : 'Not attached'}',
                          style: TextStyle(
                            fontSize: 12,
                            color: _licenseBytes != null ? AppColors.green : AppColors.muted,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                    if (_rcBytes != null) ...[
                      const SizedBox(height: 4),
                      Row(
                        children: const [
                          Icon(Icons.check_circle, size: 16, color: AppColors.green),
                          SizedBox(width: 6),
                          Text('Vehicle RC: Attached ✓', style: TextStyle(fontSize: 12, color: AppColors.green, fontWeight: FontWeight.w600)),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
            ],

            const SizedBox(height: 28),

            // Big Green Continue / Submit Button
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFED1C24),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                onPressed: _submitting
                    ? null
                    : () {
                        if (_currentStep < 4) {
                          if (!_validateCurrentStep()) return;
                          setState(() => _currentStep++);
                        } else {
                          _submitApplication();
                        }
                      },
                child: _submitting
                    ? const CircularProgressIndicator(color: Colors.white, strokeWidth: 2)
                    : Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            _currentStep < 4 ? 'Continue' : 'Submit Application',
                            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white),
                          ),
                          const SizedBox(width: 8),
                          const Icon(Icons.arrow_forward, color: Colors.white, size: 20),
                        ],
                      ),
              ),
            ),
          ],
          ), // Column
        ), // Form
      ), // SingleChildScrollView
    );
  }
}

class _StepIndicator extends StatelessWidget {
  const _StepIndicator({required this.step, required this.label, required this.isActive});

  final int step;
  final String label;
  final bool isActive;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        CircleAvatar(
          radius: 12,
          backgroundColor: isActive ? const Color(0xFFED1C24) : Colors.grey.shade300,
          child: Text(
            '$step',
            style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: isActive ? Colors.white : Colors.grey.shade600),
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: isActive ? const Color(0xFFED1C24) : Colors.grey.shade400),
        ),
      ],
    );
  }
}

class _StepLine extends StatelessWidget {
  const _StepLine({required this.isActive});

  final bool isActive;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        height: 2,
        margin: const EdgeInsets.only(bottom: 14),
        color: isActive ? const Color(0xFFED1C24) : Colors.grey.shade300,
      ),
    );
  }
}
