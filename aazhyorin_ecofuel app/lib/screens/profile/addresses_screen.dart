import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../models/address_model.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/primary_button.dart';

class AddressesScreen extends StatefulWidget {
  const AddressesScreen({super.key});

  @override
  State<AddressesScreen> createState() => _AddressesScreenState();
}

class _AddressesScreenState extends State<AddressesScreen> {
  static const String _storageKey = 'saved_delivery_addresses';
  List<AddressModel> _addresses = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadAddresses();
  }

  Future<void> _loadAddresses() async {
    setState(() => _isLoading = true);
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    if (raw != null && raw.isNotEmpty) {
      try {
        final List<dynamic> list = jsonDecode(raw);
        _addresses = list.map((item) => AddressModel.fromJson(item as Map<String, dynamic>)).toList();
      } catch (e) {
        debugPrint('Error parsing addresses: $e');
        _addresses = [AddressModel.demo];
      }
    } else {
      _addresses = [
        AddressModel.demo,
        const AddressModel(
          id: 'addr002',
          label: 'Work',
          flatHouse: 'EcoTech Tower, Suite 402',
          areaStreet: 'OMR IT Corridor, Sholinganallur',
          fullAddress: 'EcoTech Tower, Suite 402, OMR IT Corridor, Sholinganallur, Chennai - 600119',
          city: 'Chennai',
          state: 'Tamil Nadu',
          pincode: '600119',
          contactName: 'Vazhmuni M',
          phoneNumber: '+91 98765 43210',
          isDefault: false,
        ),
      ];
      await _saveAddresses();
    }

    if (mounted) {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _saveAddresses() async {
    final prefs = await SharedPreferences.getInstance();
    final jsonString = jsonEncode(_addresses.map((a) => a.toJson()).toList());
    await prefs.setString(_storageKey, jsonString);
  }

  Future<void> _setDefault(String id) async {
    setState(() {
      _addresses = _addresses.map((a) {
        return a.copyWith(isDefault: a.id == id);
      }).toList();
    });
    await _saveAddresses();
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Default delivery address updated'),
          backgroundColor: AppColors.primary,
          duration: Duration(seconds: 2),
        ),
      );
    }
  }

  Future<void> _deleteAddress(AddressModel address) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Delete Address', style: TextStyle(fontWeight: FontWeight.bold)),
        content: Text('Are you sure you want to remove "${address.label} (${address.city})"?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Cancel', style: TextStyle(color: Colors.grey)),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.error),
            child: const Text('Delete', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );

    if (confirm == true) {
      setState(() {
        _addresses.removeWhere((a) => a.id == address.id);
        // Ensure at least one default remains if list is not empty
        if (_addresses.isNotEmpty && !_addresses.any((a) => a.isDefault)) {
          _addresses[0] = _addresses[0].copyWith(isDefault: true);
        }
      });
      await _saveAddresses();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('${address.label} address removed'),
            backgroundColor: AppColors.textSecondary,
            duration: const Duration(seconds: 2),
          ),
        );
      }
    }
  }

  void _openAddressForm([AddressModel? existing]) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      useSafeArea: true,
      builder: (ctx) => _AddressFormSheet(
        initialAddress: existing,
        onSave: (AddressModel newAddr) async {
          setState(() {
            if (existing != null) {
              final idx = _addresses.indexWhere((a) => a.id == existing.id);
              if (idx != -1) {
                if (newAddr.isDefault) {
                  _addresses = _addresses.map((a) => a.copyWith(isDefault: false)).toList();
                }
                _addresses[idx] = newAddr;
              }
            } else {
              if (newAddr.isDefault || _addresses.isEmpty) {
                _addresses = _addresses.map((a) => a.copyWith(isDefault: false)).toList();
              }
              _addresses.insert(0, newAddr);
            }
          });
          await _saveAddresses();
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(existing != null ? 'Address updated successfully!' : 'New address added successfully!'),
                backgroundColor: AppColors.primary,
                duration: const Duration(seconds: 2),
              ),
            );
          }
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: CustomAppBar(
        title: 'Delivery Addresses',
        actions: [
          IconButton(
            icon: const Icon(Icons.add_location_alt_outlined),
            tooltip: 'Add Address',
            onPressed: () => _openAddressForm(),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _openAddressForm(),
        backgroundColor: AppColors.primary,
        icon: const Icon(Icons.add, color: AppColors.white),
        label: const Text(
          'Add New Address',
          style: TextStyle(fontWeight: FontWeight.bold, color: AppColors.white),
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : _addresses.isEmpty
              ? _buildEmptyState()
              : RefreshIndicator(
                  onRefresh: _loadAddresses,
                  color: AppColors.primary,
                  child: ListView(
                    padding: const EdgeInsets.only(
                      left: AppSizes.screenPadding,
                      right: AppSizes.screenPadding,
                      top: 16,
                      bottom: 80,
                    ),
                    children: [
                      _buildHeaderBanner(),
                      const SizedBox(height: 16),
                      ..._addresses.map((addr) => _buildAddressCard(addr)),
                    ],
                  ),
                ),
    );
  }

  Widget _buildHeaderBanner() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.primarySurface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.primary.withOpacity(0.2)),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: AppColors.primary.withOpacity(0.12),
              shape: BoxShape.circle,
            ),
            child: const Icon(Icons.local_shipping_outlined, color: AppColors.primary, size: 24),
          ),
          const SizedBox(width: 14),
          const Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Saved Refill Locations',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w800,
                    color: AppColors.primaryDark,
                  ),
                ),
                SizedBox(height: 2),
                Text(
                  'Easily select your saved domestic & commercial delivery addresses during refill booking.',
                  style: TextStyle(fontSize: 11, color: AppColors.textSecondary, height: 1.3),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAddressCard(AddressModel addr) {
    IconData typeIcon = Icons.home_outlined;
    if (addr.label.toLowerCase().contains('work') || addr.label.toLowerCase().contains('office')) {
      typeIcon = Icons.business_outlined;
    } else if (addr.label.toLowerCase().contains('other') || addr.label.toLowerCase().contains('shop')) {
      typeIcon = Icons.storefront_outlined;
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: addr.isDefault ? AppColors.primary : AppColors.divider,
          width: addr.isDefault ? 1.8 : 1,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.03),
            blurRadius: 8,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Row: Type, Default Badge, Popup menu
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: BoxDecoration(
              color: addr.isDefault ? AppColors.primarySurface.withOpacity(0.5) : Colors.grey.shade50,
              borderRadius: const BorderRadius.vertical(top: Radius.circular(15)),
            ),
            child: Row(
              children: [
                Icon(typeIcon, color: addr.isDefault ? AppColors.primary : AppColors.textPrimary, size: 20),
                const SizedBox(width: 8),
                Text(
                  addr.label,
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w800,
                    color: addr.isDefault ? AppColors.primaryDark : AppColors.textPrimary,
                  ),
                ),
                if (addr.isDefault) ...[
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: AppColors.primary,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.check, size: 10, color: Colors.white),
                        SizedBox(width: 3),
                        Text(
                          'DEFAULT',
                          style: TextStyle(fontSize: 9, fontWeight: FontWeight.w900, color: Colors.white),
                        ),
                      ],
                    ),
                  ),
                ],
                const Spacer(),
                IconButton(
                  icon: const Icon(Icons.edit_outlined, size: 18, color: AppColors.primary),
                  tooltip: 'Edit Address',
                  onPressed: () => _openAddressForm(addr),
                  visualDensity: VisualDensity.compact,
                ),
                IconButton(
                  icon: const Icon(Icons.delete_outline, size: 18, color: Colors.redAccent),
                  tooltip: 'Delete Address',
                  onPressed: () => _deleteAddress(addr),
                  visualDensity: VisualDensity.compact,
                ),
              ],
            ),
          ),

          // Address Content
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (addr.contactName != null && addr.contactName!.isNotEmpty) ...[
                  Row(
                    children: [
                      const Icon(Icons.person_outline, size: 14, color: AppColors.textSecondary),
                      const SizedBox(width: 6),
                      Text(
                        addr.contactName!,
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.textPrimary),
                      ),
                      if (addr.phoneNumber != null && addr.phoneNumber!.isNotEmpty) ...[
                        const Text(' • ', style: TextStyle(color: AppColors.textSecondary)),
                        Text(
                          addr.phoneNumber!,
                          style: const TextStyle(fontSize: 12, color: AppColors.textSecondary),
                        ),
                      ],
                    ],
                  ),
                  const SizedBox(height: 8),
                ],
                Text(
                  addr.fullAddress,
                  style: const TextStyle(fontSize: 13, height: 1.45, color: AppColors.textPrimary),
                ),
                const SizedBox(height: 6),
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: Colors.grey.shade100,
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: Colors.grey.shade300),
                      ),
                      child: Text(
                        '${addr.city} - ${addr.pincode}',
                        style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.textSecondary),
                      ),
                    ),
                    if (addr.state != null && addr.state!.isNotEmpty) ...[
                      const SizedBox(width: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: Colors.grey.shade100,
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(color: Colors.grey.shade300),
                        ),
                        child: Text(
                          addr.state!,
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.textSecondary),
                        ),
                      ),
                    ],
                  ],
                ),
                const Divider(height: 24),

                // Bottom row: Set as default or active status
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    if (!addr.isDefault)
                      Flexible(
                        child: TextButton.icon(
                          onPressed: () => _setDefault(addr.id),
                          icon: const Icon(Icons.radio_button_unchecked, size: 16, color: AppColors.primary),
                          label: const Text(
                            'Set as Default Delivery Address',
                            style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.primary),
                            overflow: TextOverflow.ellipsis,
                          ),
                          style: TextButton.styleFrom(
                            padding: EdgeInsets.zero,
                            minimumSize: Size.zero,
                            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                          ),
                        ),
                      )
                    else
                      const Flexible(
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.check_circle, size: 16, color: AppColors.primary),
                            SizedBox(width: 6),
                            Flexible(
                              child: Text(
                                'Active default refill address',
                                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primary),
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ],
                        ),
                      ),
                    const SizedBox(width: 8),
                    OutlinedButton.icon(
                      onPressed: () => _openAddressForm(addr),
                      icon: const Icon(Icons.edit, size: 12),
                      label: const Text('Edit'),
                      style: OutlinedButton.styleFrom(
                        visualDensity: VisualDensity.compact,
                        foregroundColor: AppColors.primaryDark,
                        side: BorderSide(color: Colors.grey.shade300),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                        minimumSize: const Size(0, 32),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: AppColors.primarySurface,
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.location_off_outlined, size: 48, color: AppColors.primary),
            ),
            const SizedBox(height: 20),
            const Text(
              'No Saved Addresses Yet',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.primaryDark),
            ),
            const SizedBox(height: 8),
            const Text(
              'Add your delivery locations to order cylinder refills with a single tap.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: () => _openAddressForm(),
              icon: const Icon(Icons.add),
              label: const Text('Add Your First Address'),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.white,
                minimumSize: const Size(0, 44),
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ---------------------------------------------------------------------------
// Add / Edit Address Bottom Sheet Form
// ---------------------------------------------------------------------------

class _AddressFormSheet extends StatefulWidget {
  final AddressModel? initialAddress;
  final ValueChanged<AddressModel> onSave;

  const _AddressFormSheet({this.initialAddress, required this.onSave});

  @override
  State<_AddressFormSheet> createState() => _AddressFormSheetState();
}

class _AddressFormSheetState extends State<_AddressFormSheet> {
  final _formKey = GlobalKey<FormState>();

  late String _label;
  late TextEditingController _nameController;
  late TextEditingController _phoneController;
  late TextEditingController _flatController;
  late TextEditingController _areaController;
  late TextEditingController _cityController;
  late TextEditingController _stateController;
  late TextEditingController _pincodeController;
  late bool _isDefault;

  final List<String> _labels = ['Home', 'Work', 'Shop', 'Farmhouse', 'Other'];

  @override
  void initState() {
    super.initState();
    final a = widget.initialAddress;
    _label = a?.label ?? 'Home';
    _nameController = TextEditingController(text: a?.contactName ?? 'Vazhmuni M');
    _phoneController = TextEditingController(text: a?.phoneNumber ?? '+91 98765 43210');
    _flatController = TextEditingController(text: a?.flatHouse ?? '');
    _areaController = TextEditingController(text: a?.areaStreet ?? '');
    _cityController = TextEditingController(text: a?.city ?? 'Chennai');
    _stateController = TextEditingController(text: a?.state ?? 'Tamil Nadu');
    _pincodeController = TextEditingController(text: a?.pincode ?? '600040');
    _isDefault = a?.isDefault ?? false;

    // Parse flat/area from fullAddress if new fields were empty
    if (_flatController.text.isEmpty && a != null && a.fullAddress.isNotEmpty) {
      final parts = a.fullAddress.split(',');
      if (parts.isNotEmpty) _flatController.text = parts.first.trim();
      if (parts.length > 1) {
        _areaController.text = parts.sublist(1).join(',').replaceAll(RegExp(r'Chennai.*'), '').trim();
      }
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _flatController.dispose();
    _areaController.dispose();
    _cityController.dispose();
    _stateController.dispose();
    _pincodeController.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;

    final flat = _flatController.text.trim();
    final area = _areaController.text.trim();
    final city = _cityController.text.trim();
    final state = _stateController.text.trim();
    final pincode = _pincodeController.text.trim();

    final fullAddress = [
      flat,
      area,
      city,
      if (state.isNotEmpty) state,
      if (pincode.isNotEmpty) pincode,
    ].where((s) => s.isNotEmpty).join(', ');

    final newModel = AddressModel(
      id: widget.initialAddress?.id ?? 'addr_${DateTime.now().millisecondsSinceEpoch}',
      label: _label,
      flatHouse: flat,
      areaStreet: area,
      fullAddress: fullAddress,
      city: city,
      state: state,
      pincode: pincode,
      contactName: _nameController.text.trim(),
      phoneNumber: _phoneController.text.trim(),
      isDefault: _isDefault,
    );

    widget.onSave(newModel);
    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    final isEdit = widget.initialAddress != null;

    return Align(
      alignment: Alignment.bottomCenter,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 600),
        child: Container(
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
                      Text(
                        isEdit ? 'Edit Address' : 'Add New Address',
                        style: const TextStyle(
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

                  // Address Type Chips
                  const Text(
                    'ADDRESS TYPE',
                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: AppColors.primary, letterSpacing: 0.8),
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    children: _labels.map((lbl) {
                      final selected = _label == lbl;
                      return ChoiceChip(
                        label: Text(lbl),
                        selected: selected,
                        selectedColor: AppColors.primary,
                        labelStyle: TextStyle(
                          color: selected ? Colors.white : AppColors.textPrimary,
                          fontWeight: selected ? FontWeight.bold : FontWeight.normal,
                          fontSize: 12,
                        ),
                        backgroundColor: Colors.grey.shade100,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(20),
                          side: BorderSide(color: selected ? AppColors.primary : Colors.grey.shade300),
                        ),
                        onSelected: (val) {
                          if (val) setState(() => _label = lbl);
                        },
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 16),

                  // Contact Name & Phone
                  Row(
                    children: [
                      Expanded(
                        child: _buildTextField(
                          controller: _nameController,
                          label: 'Contact Person',
                          hint: 'e.g. Vazhmuni M',
                          icon: Icons.person_outline,
                          validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: _buildTextField(
                          controller: _phoneController,
                          label: 'Mobile Number',
                          hint: '+91 9876543210',
                          icon: Icons.phone_outlined,
                          keyboardType: TextInputType.phone,
                          validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),

                  // Flat / House / Building
                  _buildTextField(
                    controller: _flatController,
                    label: 'Flat / House No. / Building Name',
                    hint: 'e.g. No. 12, Green Avenue',
                    icon: Icons.home_work_outlined,
                    validator: (v) => v == null || v.trim().isEmpty ? 'Please enter house/flat details' : null,
                  ),
                  const SizedBox(height: 14),

                  // Area / Street / Landmark
                  _buildTextField(
                    controller: _areaController,
                    label: 'Street / Area / Landmark',
                    hint: 'e.g. 2nd Main Road, Anna Nagar',
                    icon: Icons.map_outlined,
                    validator: (v) => v == null || v.trim().isEmpty ? 'Please enter area details' : null,
                  ),
                  const SizedBox(height: 14),

                  // City, State, Pincode
                  Row(
                    children: [
                      Expanded(
                        flex: 3,
                        child: _buildTextField(
                          controller: _cityController,
                          label: 'City',
                          hint: 'Chennai',
                          icon: Icons.location_city_outlined,
                          validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        flex: 2,
                        child: _buildTextField(
                          controller: _pincodeController,
                          label: 'Pincode',
                          hint: '600040',
                          keyboardType: TextInputType.number,
                          icon: Icons.pin_drop_outlined,
                          validator: (v) {
                            if (v == null || v.trim().isEmpty) return 'Required';
                            if (v.trim().length != 6) return '6 digits';
                            return null;
                          },
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),

                  _buildTextField(
                    controller: _stateController,
                    label: 'State',
                    hint: 'Tamil Nadu',
                    icon: Icons.public_outlined,
                  ),
                  const SizedBox(height: 16),

                  // Set as default checkbox
                  CheckboxListTile(
                    contentPadding: EdgeInsets.zero,
                    value: _isDefault,
                    title: const Text(
                      'Set as default delivery address',
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.textPrimary),
                    ),
                    subtitle: const Text(
                      'Used automatically for new LPG cylinder refill bookings',
                      style: TextStyle(fontSize: 11, color: AppColors.textSecondary),
                    ),
                    activeColor: AppColors.primary,
                    controlAffinity: ListTileControlAffinity.leading,
                    onChanged: (val) {
                      setState(() => _isDefault = val ?? false);
                    },
                  ),
                  const SizedBox(height: 20),

                  PrimaryButton(
                    text: isEdit ? 'Update Address' : 'Save Address',
                    icon: isEdit ? Icons.check : Icons.add_location_alt,
                    onPressed: _submit,
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    required String hint,
    IconData? icon,
    TextInputType? keyboardType,
    String? Function(String?)? validator,
  }) {
    return TextFormField(
      controller: controller,
      keyboardType: keyboardType,
      validator: validator,
      style: const TextStyle(fontSize: 13, color: AppColors.textPrimary),
      decoration: InputDecoration(
        labelText: label,
        hintText: hint,
        labelStyle: const TextStyle(fontSize: 12, color: AppColors.textSecondary),
        hintStyle: TextStyle(fontSize: 12, color: Colors.grey.shade400),
        prefixIcon: icon != null ? Icon(icon, size: 18, color: AppColors.primary) : null,
        filled: true,
        fillColor: Colors.grey.shade50,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: Colors.grey.shade300),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: Colors.grey.shade300),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.primary, width: 1.5),
        ),
      ),
    );
  }
}
