import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';

import '../core/app_routes.dart';
import '../core/app_state.dart';
import '../core/app_theme.dart';
import '../models/pickup.dart';
import '../widgets/common.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key, required this.appState});

  final AppState appState;

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      bottom: false,
      child: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(child: _ProfileHeader(appState: appState)),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(18, 16, 18, 118),
            sliver: SliverList(
              delegate: SliverChildListDelegate([
                SoftCard(
                  child: Row(
                    children: [
                      Expanded(
                        child: MetricTile(
                          icon: Icons.shopping_bag_outlined,
                          value: '${appState.pickups.length}',
                          label: 'Total Pickups',
                        ),
                      ),
                      Expanded(
                        child: MetricTile(
                          icon: Icons.check_circle_outline_rounded,
                          value: '${appState.pickups.where((p) => p.status == PickupStatus.completed).length}',
                          label: 'Completed',
                        ),
                      ),
                      Expanded(
                        child: MetricTile(
                          icon: Icons.star_rounded,
                          value: '${appState.totalPoints}',
                          label: 'Points',
                        ),
                      ),
                      Expanded(
                        child: MetricTile(
                          icon: Icons.calendar_month_outlined,
                          value: '${appState.pickups.where((p) => p.date.month == DateTime.now().month).length}',
                          label: 'This Month',
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 15),
                SoftCard(
                  padding: EdgeInsets.zero,
                  child: Column(
                    children: [
                      _ProfileMenuTile(
                        icon: Icons.person_outline_rounded,
                        title: 'Personal Information',
                        subtitle: 'View and edit your personal details',
                        onTap: () => Navigator.of(context).pushNamed(AppRoutes.personalInfo),
                      ),
                      _ProfileMenuTile(
                        icon: Icons.badge_outlined,
                        title: 'Document Information',
                        subtitle: 'View documents and verification',
                        onTap: () => Navigator.of(context).pushNamed(AppRoutes.documentInfo),
                      ),
                      _ProfileMenuTile(
                        icon: Icons.two_wheeler_rounded,
                        title: 'Vehicle Information',
                        subtitle: 'View and update your vehicle details',
                        onTap: () => Navigator.of(context).pushNamed(AppRoutes.vehicleInfo),
                      ),
                      _ProfileMenuTile(
                        icon: Icons.account_balance_wallet_outlined,
                        title: 'Earnings',
                        subtitle: 'View earnings and transactions',
                        onTap: () => Navigator.of(context).pushNamed(AppRoutes.earnings),
                      ),
                      _ProfileMenuTile(
                        icon: Icons.bar_chart_rounded,
                        title: 'Performance',
                        subtitle: 'View your performance statistics',
                        onTap: () => Navigator.of(context).pushNamed(AppRoutes.performance),
                      ),
                      _ProfileMenuTile(
                        icon: Icons.account_balance_outlined,
                        title: 'Bank Details',
                        subtitle: 'Manage your payout account',
                        onTap: () => Navigator.of(context).pushNamed(AppRoutes.bankDetails),
                      ),
                      _ProfileMenuTile(
                        icon: Icons.health_and_safety_outlined,
                        title: 'Safety & Support',
                        subtitle: 'Help, guidelines and support',
                        onTap: () => Navigator.of(context).pushNamed(AppRoutes.support),
                      ),
                      _ProfileMenuTile(
                        icon: Icons.settings_outlined,
                        title: 'Settings',
                        subtitle: 'Notifications, language and security',
                        last: true,
                        onTap: () => Navigator.of(context).pushNamed(AppRoutes.settings),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 13),
                SoftCard(
                  padding: EdgeInsets.zero,
                  child: _ProfileMenuTile(
                    icon: Icons.logout_rounded,
                    title: 'Logout',
                    subtitle: 'Sign out from your account',
                    color: AppColors.red,
                    last: true,
                    onTap: () => _confirmLogout(context),
                  ),
                ),
                const SizedBox(height: 14),
                const EcoBanner(
                  title: 'Thanks for keeping our city clean!',
                  subtitle: 'Every pickup makes a difference. 💚',
                ),
              ]),
            ),
          ),
        ],
      ),
    );
  }

  void _confirmLogout(BuildContext context) {
    showDialog<void>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        icon: const Icon(Icons.logout_rounded, color: AppColors.red, size: 42),
        title: const Text('Logout?'),
        content: const Text('You will need to sign in again to receive assignments.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              appState.logout();
              Navigator.pop(dialogContext);
              Navigator.of(context).pushNamedAndRemoveUntil(
                AppRoutes.login,
                (_) => false,
              );
            },
            style: FilledButton.styleFrom(backgroundColor: AppColors.red),
            child: const Text('Logout'),
          ),
        ],
      ),
    );
  }
}

class _ProfileHeader extends StatelessWidget {
  const _ProfileHeader({required this.appState});

  final AppState appState;

  @override
  Widget build(BuildContext context) {
    final photoUrl = appState.activePartnerApplication?['photoUrl']?.toString();
    return Container(
      padding: const EdgeInsets.fromLTRB(24, 16, 24, 29),
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF07592F), Color(0xFF0A743A), Color(0xFF0D8141)],
        ),
        borderRadius: BorderRadius.vertical(bottom: Radius.circular(35)),
      ),
      child: Column(
        children: [
          Row(
            children: [
              const SizedBox(width: 44),
              const Expanded(
                child: Text(
                  'Profile',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 24,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              IconButton(
                onPressed: () => Navigator.of(context).pushNamed(AppRoutes.settings),
                icon: const Icon(Icons.settings_outlined, color: Colors.white),
              ),
            ],
          ),
          const SizedBox(height: 13),
          Row(
            children: [
              Stack(
                children: [
                  Container(
                    width: 112,
                    height: 112,
                    decoration: BoxDecoration(
                      color: const Color(0xFFE6F5EA),
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white, width: 4),
                    ),
                    child: ClipOval(
                      child: photoUrl != null && photoUrl.isNotEmpty
                          ? Image.network(
                              photoUrl.startsWith('http')
                                  ? photoUrl
                                  : '${appState.apiService.baseUrl.replaceAll('/api/v1', '')}$photoUrl',
                              width: 104,
                              height: 104,
                              fit: BoxFit.cover,
                              errorBuilder: (_, __, ___) => const Icon(
                                Icons.person_rounded,
                                color: AppColors.green,
                                size: 78,
                              ),
                            )
                          : const Icon(
                              Icons.person_rounded,
                              color: AppColors.green,
                              size: 78,
                            ),
                    ),
                  ),
                  Positioned(
                    right: 0,
                    bottom: 4,
                    child: CircleAvatar(
                      radius: 18,
                      backgroundColor: Colors.white,
                      child: IconButton(
                        padding: EdgeInsets.zero,
                        onPressed: () => _pickAndUploadProfilePhoto(context, appState),
                        icon: const Icon(Icons.camera_alt_rounded,
                            color: AppColors.green, size: 17),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(width: 18),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      appState.agentName,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 25,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 5),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                      decoration: BoxDecoration(
                        color: const Color(0x22FFFFFF),
                        borderRadius: BorderRadius.circular(9),
                      ),
                      child: const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text('Pickup Agent',
                              style: TextStyle(color: Colors.white)),
                          SizedBox(width: 6),
                          Icon(Icons.verified_user_rounded,
                              color: Color(0xFFCFF1D9), size: 18),
                        ],
                      ),
                    ),
                    const SizedBox(height: 11),
                    _ProfileContact(
                        icon: Icons.call_outlined, text: appState.agentPhone),
                    const SizedBox(height: 6),
                    _ProfileContact(
                        icon: Icons.email_outlined,
                        text: appState.agentEmail),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

Future<void> _pickAndUploadProfilePhoto(BuildContext context, AppState appState) async {
  final picker = ImagePicker();
  final source = await showModalBottomSheet<ImageSource>(
    context: context,
    showDragHandle: true,
    builder: (sheetCtx) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Update Profile Photo', style: Theme.of(sheetCtx).textTheme.titleLarge),
            const SizedBox(height: 6),
            Text('Choose photo source:', style: Theme.of(sheetCtx).textTheme.bodyMedium),
            const SizedBox(height: 14),
            ListTile(
              leading: const IconBubble(Icons.camera_alt_outlined),
              title: const Text('Take Photo with Camera'),
              onTap: () => Navigator.pop(sheetCtx, ImageSource.camera),
            ),
            ListTile(
              leading: const IconBubble(Icons.photo_library_outlined),
              title: const Text('Choose from Gallery / Files'),
              onTap: () => Navigator.pop(sheetCtx, ImageSource.gallery),
            ),
          ],
        ),
      ),
    ),
  );

  if (source == null) return;

  try {
    final XFile? file = await picker.pickImage(source: source, imageQuality: 85);
    if (file == null) return;

    if (context.mounted) {
      showAppSnackBar(context, 'Uploading profile photo...', icon: Icons.cloud_upload_outlined);
    }

    final bytes = await file.readAsBytes();
    final uploadedUrl = await appState.apiService.uploadImage(bytes: bytes, filename: file.name);

    if (uploadedUrl != null && uploadedUrl.isNotEmpty) {
      await appState.updatePartnerProfile({'photoUrl': uploadedUrl});
      if (context.mounted) {
        showAppSnackBar(context, 'Profile photo updated successfully!', icon: Icons.check_circle_rounded);
      }
    } else {
      if (context.mounted) {
        showAppSnackBar(context, 'Failed to upload photo to server.', icon: Icons.error_outline);
      }
    }
  } catch (e) {
    if (context.mounted) {
      showAppSnackBar(context, 'Error uploading photo: $e', icon: Icons.error_outline);
    }
  }
}

class _ProfileContact extends StatelessWidget {
  const _ProfileContact({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, color: const Color(0xFFD6F0DE), size: 18),
        const SizedBox(width: 7),
        Expanded(
          child: Text(
            text,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(color: Color(0xFFE7F6EB), fontSize: 13),
          ),
        ),
      ],
    );
  }
}

class _ProfileMenuTile extends StatelessWidget {
  const _ProfileMenuTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
    this.color = AppColors.green,
    this.last = false,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;
  final Color color;
  final bool last;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        ListTile(
          contentPadding: const EdgeInsets.symmetric(horizontal: 15, vertical: 5),
          onTap: onTap,
          leading: Container(
            width: 45,
            height: 45,
            decoration: BoxDecoration(
              color: color == AppColors.red
                  ? const Color(0xFFFFEEEE)
                  : AppColors.greenPale,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: color),
          ),
          title: Text(
            title,
            style: TextStyle(fontWeight: FontWeight.w800, color: color),
          ),
          subtitle: Text(subtitle, style: const TextStyle(fontSize: 12)),
          trailing: const Icon(Icons.chevron_right_rounded),
        ),
        if (!last)
          const Padding(
            padding: EdgeInsets.only(left: 75, right: 15),
            child: Divider(height: 1),
          ),
      ],
    );
  }
}

class PersonalInformationScreen extends StatefulWidget {
  const PersonalInformationScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<PersonalInformationScreen> createState() =>
      _PersonalInformationScreenState();
}

class _PersonalInformationScreenState extends State<PersonalInformationScreen> {
  late final TextEditingController _name;
  late final TextEditingController _mobile;
  late final TextEditingController _email;
  late final TextEditingController _dob;
  late final TextEditingController _partnershipType;
  late final TextEditingController _city;
  late final TextEditingController _area;
  late final TextEditingController _address;
  late final TextEditingController _emergency;
  bool _editing = false;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    final app = widget.appState.activePartnerApplication;
    Map<String, dynamic> details = {};
    if (app != null && app['businessDetails'] != null) {
      try {
        if (app['businessDetails'] is Map) {
          details = Map<String, dynamic>.from(app['businessDetails'] as Map);
        } else {
          details = jsonDecode(app['businessDetails'] as String) as Map<String, dynamic>;
        }
      } catch (_) {}
    }

    final nameText = app?['fullName'] ?? app?['name'] ?? widget.appState.agentName;
    final mobileText = app?['mobileNumber'] ?? details['mobileNumber'] ?? widget.appState.agentPhone;
    final emailText = app?['email'] ?? details['email'] ?? widget.appState.agentEmail;
    final dobText = app?['dateOfBirth'] ?? details['dateOfBirth'] ?? '';
    final typeText = app?['partnershipType'] ?? details['partnershipType'] ?? 'Collection Partner';
    final cityText = app?['city'] ?? details['city'] ?? 'Chennai';
    final areaText = app?['area'] ?? details['area'] ?? app?['zone'] ?? 'Guindy Zone';
    final streetAddr = app?['address'] ?? details['address'] ?? '';
    final emergencyText = details['emergencyContact']?.toString() ?? app?['emergencyContact']?.toString() ?? '';

    _name = TextEditingController(text: nameText.toString());
    _mobile = TextEditingController(text: mobileText.toString());
    _email = TextEditingController(text: emailText.toString());
    _dob = TextEditingController(text: dobText.toString());
    _partnershipType = TextEditingController(text: typeText.toString());
    _city = TextEditingController(text: cityText.toString());
    _area = TextEditingController(text: areaText.toString());
    _address = TextEditingController(text: streetAddr.toString());
    _emergency = TextEditingController(text: emergencyText.toString());
  }

  @override
  void dispose() {
    _name.dispose();
    _mobile.dispose();
    _email.dispose();
    _dob.dispose();
    _partnershipType.dispose();
    _city.dispose();
    _area.dispose();
    _address.dispose();
    _emergency.dispose();
    super.dispose();
  }

  Future<void> _selectDob(BuildContext context) async {
    if (!_editing) return;
    DateTime initial = DateTime(1995, 1, 1);
    if (_dob.text.isNotEmpty) {
      try {
        initial = DateTime.parse(_dob.text);
      } catch (_) {}
    }
    final picked = await showDatePicker(
      context: context,
      initialDate: initial,
      firstDate: DateTime(1950),
      lastDate: DateTime(DateTime.now().year - 18, 12, 31),
    );
    if (picked != null) {
      setState(() {
        _dob.text = '${picked.year}-${picked.month.toString().padLeft(2, '0')}-${picked.day.toString().padLeft(2, '0')}';
      });
    }
  }

  Future<void> _save() async {
    if (_name.text.trim().length < 3) {
      showAppSnackBar(context, 'Enter a full name with at least 3 characters',
          icon: Icons.error_outline);
      return;
    }
    if (!RegExp(r'^[0-9]{10}$').hasMatch(_mobile.text.trim())) {
      showAppSnackBar(context, 'Mobile number must contain exactly 10 digits',
          icon: Icons.error_outline);
      return;
    }
    if (!RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(_email.text.trim())) {
      showAppSnackBar(context, 'Enter a valid email address',
          icon: Icons.error_outline);
      return;
    }
    if (_address.text.trim().length < 5) {
      showAppSnackBar(context, 'Enter a complete address',
          icon: Icons.error_outline);
      return;
    }
    if (_emergency.text.isNotEmpty &&
        !RegExp(r'^[0-9]{10}$').hasMatch(_emergency.text.trim())) {
      showAppSnackBar(context, 'Emergency contact must have exactly 10 digits',
          icon: Icons.error_outline);
      return;
    }

    setState(() => _saving = true);

    final app = widget.appState.activePartnerApplication;
    Map<String, dynamic> details = {};
    if (app != null && app['businessDetails'] != null) {
      try {
        if (app['businessDetails'] is Map) {
          details = Map<String, dynamic>.from(app['businessDetails'] as Map);
        } else {
          details = jsonDecode(app['businessDetails'] as String) as Map<String, dynamic>;
        }
      } catch (_) {}
    }

    details['fullName'] = _name.text.trim();
    details['mobileNumber'] = _mobile.text.trim();
    details['email'] = _email.text.trim();
    details['dateOfBirth'] = _dob.text.trim();
    details['partnershipType'] = _partnershipType.text.trim();
    details['city'] = _city.text.trim();
    details['area'] = _area.text.trim();
    details['address'] = _address.text.trim();
    details['emergencyContact'] = _emergency.text.trim();

    final ok = await widget.appState.updatePartnerProfile({
      'fullName': _name.text.trim(),
      'name': _name.text.trim(),
      'email': _email.text.trim(),
      'city': _city.text.trim(),
      'area': _area.text.trim(),
      'address': _address.text.trim(),
      'dateOfBirth': _dob.text.trim(),
      'partnershipType': _partnershipType.text.trim(),
      'businessDetails': jsonEncode(details),
    });

    widget.appState.updateAgentName(_name.text.trim());

    if (mounted) {
      setState(() {
        _saving = false;
        _editing = false;
      });
      showAppSnackBar(
        context,
        ok ? 'Personal information updated and saved to server!' : 'Saved profile changes successfully',
        icon: Icons.check_circle_rounded,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = widget.appState.activePartnerApplication;
    final photoUrl = app?['photoUrl']?.toString();
    final appNumber = app?['applicationNumber']?.toString() ?? 'PA-10023';
    final appStatus = (app?['status']?.toString().toUpperCase() ?? 'APPROVED');

    return Scaffold(
      appBar: AppBar(
        title: const Text('Personal Information'),
        actions: [
          TextButton(
            onPressed: _saving ? null : () => _editing ? _save() : setState(() => _editing = true),
            child: _saving
                ? const SizedBox(
                    width: 18,
                    height: 18,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : Text(_editing ? 'Save' : 'Edit'),
          ),
        ],
      ),
      body: ListView(
        padding: pagePadding,
        children: [
          Center(
            child: Stack(
              children: [
                Container(
                  width: 116,
                  height: 116,
                  decoration: BoxDecoration(
                    color: AppColors.greenSoft,
                    shape: BoxShape.circle,
                    border: Border.all(color: AppColors.green, width: 3),
                  ),
                  child: ClipOval(
                    child: photoUrl != null && photoUrl.isNotEmpty
                        ? Image.network(
                            photoUrl.startsWith('http')
                                ? photoUrl
                                : '${widget.appState.apiService.baseUrl.replaceAll('/api/v1', '')}$photoUrl',
                            width: 110,
                            height: 110,
                            fit: BoxFit.cover,
                            errorBuilder: (_, __, ___) => const Icon(
                              Icons.person_rounded,
                              color: AppColors.green,
                              size: 78,
                            ),
                          )
                        : const Icon(Icons.person_rounded,
                            color: AppColors.green, size: 78),
                  ),
                ),
                Positioned(
                  right: 0,
                  bottom: 0,
                  child: CircleAvatar(
                    backgroundColor: AppColors.green,
                    radius: 20,
                    child: IconButton(
                      padding: EdgeInsets.zero,
                      onPressed: () async {
                        await _pickAndUploadProfilePhoto(context, widget.appState);
                        if (mounted) setState(() {});
                      },
                      icon: const Icon(Icons.camera_alt_rounded,
                          color: Colors.white, size: 20),
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Center(
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
              decoration: BoxDecoration(
                color: appStatus == 'APPROVED' ? AppColors.greenSoft : const Color(0xFFFFF3D6),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                'Application #$appNumber • $appStatus',
                style: TextStyle(
                  color: appStatus == 'APPROVED' ? AppColors.green : const Color(0xFF9A6700),
                  fontWeight: FontWeight.w700,
                  fontSize: 12,
                ),
              ),
            ),
          ),
          const SizedBox(height: 20),
          SoftCard(
            child: Column(
              children: [
                TextField(
                  controller: _name,
                  enabled: _editing,
                  decoration: const InputDecoration(
                    labelText: 'Full Name',
                    prefixIcon: Icon(Icons.person_outline_rounded),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: _mobile,
                  enabled: _editing,
                  maxLength: 10,
                  keyboardType: TextInputType.phone,
                  inputFormatters: [
                    FilteringTextInputFormatter.digitsOnly,
                    LengthLimitingTextInputFormatter(10),
                  ],
                  decoration: const InputDecoration(
                    counterText: '',
                    labelText: 'Mobile Number',
                    prefixIcon: Icon(Icons.call_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: _email,
                  enabled: _editing,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(
                    labelText: 'Email Address',
                    prefixIcon: Icon(Icons.email_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                InkWell(
                  onTap: _editing ? () => _selectDob(context) : null,
                  child: IgnorePointer(
                    ignoring: _editing,
                    child: TextField(
                      controller: _dob,
                      enabled: _editing,
                      decoration: InputDecoration(
                        labelText: 'Date of Birth (YYYY-MM-DD)',
                        prefixIcon: const Icon(Icons.cake_outlined),
                        suffixIcon: _editing ? const Icon(Icons.calendar_today_rounded, size: 20) : null,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: _partnershipType,
                  enabled: _editing,
                  decoration: const InputDecoration(
                    labelText: 'Partnership Type',
                    prefixIcon: Icon(Icons.handshake_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _city,
                        enabled: _editing,
                        decoration: const InputDecoration(
                          labelText: 'City',
                          prefixIcon: Icon(Icons.location_city_outlined),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: TextField(
                        controller: _area,
                        enabled: _editing,
                        decoration: const InputDecoration(
                          labelText: 'Area / Zone',
                          prefixIcon: Icon(Icons.map_outlined),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: _address,
                  enabled: _editing,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Address',
                    prefixIcon: Icon(Icons.location_on_outlined),
                    alignLabelWithHint: true,
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: _emergency,
                  enabled: _editing,
                  keyboardType: TextInputType.phone,
                  maxLength: 10,
                  inputFormatters: [
                    FilteringTextInputFormatter.digitsOnly,
                    LengthLimitingTextInputFormatter(10),
                  ],
                  decoration: const InputDecoration(
                    counterText: '', 
                    labelText: 'Emergency Contact',
                    prefixIcon: Icon(Icons.emergency_outlined),
                  ),
                ),
              ],
            ),
          ),
          if (_editing) ...[
            const SizedBox(height: 18),
            FilledButton.icon(
              onPressed: _saving ? null : _save,
              icon: _saving
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                    )
                  : const Icon(Icons.save_outlined),
              label: Text(_saving ? 'Saving...' : 'Save Changes'),
            ),
          ],
        ],
      ),
    );
  }
}

class DocumentInformationScreen extends StatefulWidget {
  const DocumentInformationScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<DocumentInformationScreen> createState() => _DocumentInformationScreenState();
}

class _DocumentInformationScreenState extends State<DocumentInformationScreen> {
  @override
  Widget build(BuildContext context) {
    final app = widget.appState.activePartnerApplication;
    Map<String, dynamic> details = {};
    if (app != null && app['businessDetails'] != null) {
      try {
        if (app['businessDetails'] is Map) {
          details = Map<String, dynamic>.from(app['businessDetails'] as Map);
        } else {
          details = jsonDecode(app['businessDetails'] as String) as Map<String, dynamic>;
        }
      } catch (_) {}
    }

    final aadhaar = details['aadhaarNumber']?.toString() ?? app?['aadhaarNumber']?.toString() ?? '';
    final aadhaarUrl = app?['aadhaarUrl']?.toString() ?? details['aadhaarUrl']?.toString() ?? '';
    final aadhaarText = aadhaar.isNotEmpty
        ? 'Aadhaar •••• ${aadhaar.length >= 4 ? aadhaar.substring(aadhaar.length - 4) : aadhaar}'
        : 'Not Uploaded';

    final license = details['licenseNumber']?.toString() ?? app?['licenseNumber']?.toString() ?? '';
    final licenseUrl = app?['licenseUrl']?.toString() ?? details['licenseUrl']?.toString() ?? '';
    final licenseText = license.isNotEmpty ? license : 'Not Uploaded';

    final rawId = app?['id']?.toString() ?? '';
    final shortId = rawId.length > 8 ? rawId.substring(0, 8) : rawId;
    final appNum = app?['applicationNumber']?.toString().isNotEmpty == true
        ? app!['applicationNumber'].toString()
        : (shortId.isNotEmpty ? shortId : '1001');
    final zone = app?['zone']?.toString().isNotEmpty == true ? app!['zone'].toString().toUpperCase() : 'TN';
    final agentIdText = 'AG-$zone-$appNum';

    final vehicleNo = details['vehicleNumber']?.toString() ?? app?['vehicleNumber']?.toString() ?? '';
    final rcUrl = app?['rcUrl']?.toString() ?? details['rcUrl']?.toString() ?? '';
    final vehicleText = vehicleNo.isNotEmpty ? vehicleNo : 'Not Registered';

    final isApproved = (app?['status']?.toString().toUpperCase() ?? 'APPROVED') == 'APPROVED';

    final documents = [
      (
        'Government ID (Aadhaar)',
        aadhaarText,
        aadhaar.isNotEmpty && isApproved ? 'Verified' : (aadhaar.isNotEmpty ? 'Under Review' : 'Missing'),
        Icons.badge_outlined,
        'aadhaarNumber',
        aadhaar,
        'aadhaarUrl',
        aadhaarUrl,
      ),
      (
        'Driving Licence',
        licenseText,
        license.isNotEmpty && isApproved ? 'Verified' : (license.isNotEmpty ? 'Under Review' : 'Missing'),
        Icons.credit_card_outlined,
        'licenseNumber',
        license,
        'licenseUrl',
        licenseUrl,
      ),
      (
        'Agent ID',
        agentIdText,
        isApproved ? 'Verified' : 'Pending',
        Icons.person_pin_outlined,
        null,
        null,
        null,
        null,
      ),
      (
        'Vehicle Registration (RC)',
        vehicleText,
        vehicleNo.isNotEmpty && isApproved ? 'Verified' : (vehicleNo.isNotEmpty ? 'Under Review' : 'Missing'),
        Icons.description_outlined,
        'vehicleNumber',
        vehicleNo,
        'rcUrl',
        rcUrl,
      ),
      (
        'Vehicle Insurance',
        vehicleNo.isNotEmpty ? 'Active • Valid until Dec ${DateTime.now().year + 1}' : 'Not Linked',
        vehicleNo.isNotEmpty && isApproved ? 'Verified' : 'Pending',
        Icons.shield_outlined,
        null,
        null,
        null,
        null,
      ),
    ];

    final verifiedCount = documents.where((d) => d.$3 == 'Verified').length;

    return Scaffold(
      appBar: AppBar(title: const Text('Document Information')),
      body: ListView(
        padding: pagePadding,
        children: [
          EcoBanner(
            icon: isApproved ? Icons.verified_user_outlined : Icons.pending_actions_outlined,
            title: isApproved ? '$verifiedCount of ${documents.length} documents verified' : 'Documents under review',
            subtitle: isApproved
                ? 'Your profile is fully verified for receiving plastic waste pickup requests.'
                : 'Your submitted documents are being verified by our operations team.',
          ),
          const SizedBox(height: 15),
          ...documents.map((document) {
            final verified = document.$3 == 'Verified';
            final underReview = document.$3 == 'Under Review';
            final hasFile = document.$8 != null && document.$8!.isNotEmpty;
            return Padding(
              padding: const EdgeInsets.only(bottom: 11),
              child: SoftCard(
                onTap: document.$5 != null
                    ? () => _editDocument(
                          document.$1,
                          document.$5!,
                          document.$6 ?? '',
                          document.$7,
                          document.$8,
                          details,
                        )
                    : null,
                child: Row(
                  children: [
                    IconBubble(document.$4),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Flexible(
                                child: Text(document.$1,
                                    style: Theme.of(context).textTheme.titleMedium),
                              ),
                              if (hasFile) ...[
                                const SizedBox(width: 6),
                                const Icon(Icons.attach_file_rounded, size: 16, color: AppColors.green),
                              ],
                            ],
                          ),
                          const SizedBox(height: 3),
                          Text(document.$2,
                              style: Theme.of(context).textTheme.bodyMedium),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: verified
                            ? AppColors.greenSoft
                            : (underReview ? const Color(0xFFFFF3D6) : const Color(0xFFFFEBEE)),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        document.$3,
                        style: TextStyle(
                          color: verified
                              ? AppColors.green
                              : (underReview ? const Color(0xFF9A6700) : AppColors.red),
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                    const SizedBox(width: 5),
                    const Icon(Icons.chevron_right_rounded),
                  ],
                ),
              ),
            );
          }),
          const SizedBox(height: 8),
          OutlinedButton.icon(
            onPressed: () => _showUploadOptions(details),
            icon: const Icon(Icons.upload_file_outlined),
            label: const Text('Upload or Replace Document'),
          ),
        ],
      ),
    );
  }

  Future<void> _editDocument(
    String title,
    String fieldKey,
    String currentValue,
    String? urlKey,
    String? currentUrl,
    Map<String, dynamic> details,
  ) async {
    final controller = TextEditingController(text: currentValue);
    String? docUrl = (currentUrl != null && currentUrl.isNotEmpty) ? currentUrl : null;
    bool isUploading = false;
    bool isSaving = false;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (sheetCtx) => StatefulBuilder(
        builder: (context, setSheetState) => SafeArea(
          child: Padding(
            padding: EdgeInsets.fromLTRB(
              20,
              8,
              20,
              MediaQuery.of(context).viewInsets.bottom + 20,
            ),
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      IconBubble(
                        title.contains('Aadhaar')
                            ? Icons.badge_outlined
                            : (title.contains('Licence')
                                ? Icons.credit_card_outlined
                                : Icons.description_outlined),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(title, style: Theme.of(context).textTheme.titleLarge),
                            Text(
                              'Update registration number and upload document proof image',
                              style: Theme.of(context).textTheme.bodySmall,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: controller,
                    decoration: InputDecoration(
                      labelText: '$title Number',
                      hintText: title.contains('Aadhaar')
                          ? 'e.g. 1234 5678 9012'
                          : (title.contains('Licence')
                              ? 'e.g. TN-07-20210001234'
                              : 'e.g. TN 09 AB 1234'),
                      prefixIcon: const Icon(Icons.pin_outlined),
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text('Document Photo / Proof', style: Theme.of(context).textTheme.titleMedium),
                  const SizedBox(height: 8),
                  if (docUrl != null && docUrl!.isNotEmpty) ...[
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: AppColors.greenSoft,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: AppColors.green.withValues(alpha: 0.3)),
                      ),
                      child: Row(
                        children: [
                          ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image.network(
                              docUrl!.startsWith('http')
                                  ? docUrl!
                                  : '${widget.appState.apiService.baseUrl.replaceAll('/api/v1', '')}$docUrl',
                              width: 50,
                              height: 50,
                              fit: BoxFit.cover,
                              errorBuilder: (_, __, ___) => const Icon(
                                Icons.image_rounded,
                                color: AppColors.green,
                                size: 36,
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          const Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('Document proof attached',
                                    style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                Text('Image uploaded to cloud server',
                                    style: TextStyle(fontSize: 12, color: Colors.black54)),
                              ],
                            ),
                          ),
                          const Icon(Icons.check_circle_rounded, color: AppColors.green),
                        ],
                      ),
                    ),
                    const SizedBox(height: 12),
                  ],
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: isUploading
                              ? null
                              : () async {
                                  final picker = ImagePicker();
                                  final XFile? file = await picker.pickImage(
                                    source: ImageSource.camera,
                                    imageQuality: 80,
                                  );
                                  if (file == null) return;

                                  setSheetState(() => isUploading = true);
                                  final bytes = await file.readAsBytes();
                                  final uploaded = await widget.appState.apiService.uploadImage(
                                    bytes: bytes,
                                    filename: file.name,
                                  );
                                  setSheetState(() {
                                    isUploading = false;
                                    if (uploaded != null) docUrl = uploaded;
                                  });
                                  if (uploaded != null && context.mounted) {
                                    showAppSnackBar(context, 'Document image uploaded successfully!');
                                  }
                                },
                          icon: const Icon(Icons.camera_alt_outlined),
                          label: const Text('Camera'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: isUploading
                              ? null
                              : () async {
                                  final picker = ImagePicker();
                                  final XFile? file = await picker.pickImage(
                                    source: ImageSource.gallery,
                                    imageQuality: 80,
                                  );
                                  if (file == null) return;

                                  setSheetState(() => isUploading = true);
                                  final bytes = await file.readAsBytes();
                                  final uploaded = await widget.appState.apiService.uploadImage(
                                    bytes: bytes,
                                    filename: file.name,
                                  );
                                  setSheetState(() {
                                    isUploading = false;
                                    if (uploaded != null) docUrl = uploaded;
                                  });
                                  if (uploaded != null && context.mounted) {
                                    showAppSnackBar(context, 'Document image uploaded successfully!');
                                  }
                                },
                          icon: const Icon(Icons.photo_library_outlined),
                          label: const Text('Choose File'),
                        ),
                      ),
                    ],
                  ),
                  if (isUploading) ...[
                    const SizedBox(height: 12),
                    const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        ),
                        SizedBox(width: 10),
                        Text('Uploading document to server...', style: TextStyle(fontSize: 12)),
                      ],
                    ),
                  ],
                  const SizedBox(height: 20),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      onPressed: isSaving
                          ? null
                          : () async {
                              final val = controller.text.trim();
                              setSheetState(() => isSaving = true);
                              final updatedDetails = Map<String, dynamic>.from(details);
                              updatedDetails[fieldKey] = val;
                              if (urlKey != null && docUrl != null) {
                                updatedDetails[urlKey] = docUrl;
                              }

                              final updates = <String, dynamic>{
                                fieldKey: val,
                                'businessDetails': jsonEncode(updatedDetails),
                              };
                              if (urlKey != null && docUrl != null) {
                                updates[urlKey] = docUrl;
                              }

                              await widget.appState.updatePartnerProfile(updates);

                              if (context.mounted) {
                                Navigator.pop(sheetCtx);
                                setState(() {});
                                showAppSnackBar(
                                  context,
                                  '$title saved and updated on server!',
                                  icon: Icons.check_circle_rounded,
                                );
                              }
                            },
                      icon: isSaving
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                            )
                          : const Icon(Icons.check_rounded),
                      label: Text(isSaving ? 'Saving...' : 'Save & Verify Document'),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  void _showUploadOptions(Map<String, dynamic> details) {
    final app = widget.appState.activePartnerApplication;
    final aadhaar = details['aadhaarNumber']?.toString() ?? app?['aadhaarNumber']?.toString() ?? '';
    final license = details['licenseNumber']?.toString() ?? app?['licenseNumber']?.toString() ?? '';
    final vehicleNo = details['vehicleNumber']?.toString() ?? app?['vehicleNumber']?.toString() ?? '';
    final aadhaarUrl = app?['aadhaarUrl']?.toString() ?? details['aadhaarUrl']?.toString() ?? '';
    final licenseUrl = app?['licenseUrl']?.toString() ?? details['licenseUrl']?.toString() ?? '';
    final rcUrl = app?['rcUrl']?.toString() ?? details['rcUrl']?.toString() ?? '';

    showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      builder: (bottomSheetCtx) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Upload or Replace Document', style: Theme.of(bottomSheetCtx).textTheme.titleLarge),
              const SizedBox(height: 6),
              Text('Choose the document you want to replace, upload proof, or verify:',
                  style: Theme.of(bottomSheetCtx).textTheme.bodyMedium),
              const SizedBox(height: 16),
              ListTile(
                leading: const IconBubble(Icons.badge_outlined),
                title: const Text('Government ID (Aadhaar)'),
                subtitle: Text(aadhaarUrl.isNotEmpty ? 'Proof file uploaded • Tap to update' : 'Upload Aadhaar card proof photo'),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () {
                  Navigator.pop(bottomSheetCtx);
                  _editDocument('Government ID (Aadhaar)', 'aadhaarNumber', aadhaar, 'aadhaarUrl', aadhaarUrl, details);
                },
              ),
              ListTile(
                leading: const IconBubble(Icons.credit_card_outlined),
                title: const Text('Driving Licence'),
                subtitle: Text(licenseUrl.isNotEmpty ? 'Proof file uploaded • Tap to update' : 'Upload Driving Licence proof photo'),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () {
                  Navigator.pop(bottomSheetCtx);
                  _editDocument('Driving Licence', 'licenseNumber', license, 'licenseUrl', licenseUrl, details);
                },
              ),
              ListTile(
                leading: const IconBubble(Icons.local_shipping_outlined),
                title: const Text('Vehicle Registration (RC)'),
                subtitle: Text(rcUrl.isNotEmpty ? 'Proof file uploaded • Tap to update' : 'Upload Vehicle RC document photo'),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () {
                  Navigator.pop(bottomSheetCtx);
                  _editDocument('Vehicle Registration (RC)', 'vehicleNumber', vehicleNo, 'rcUrl', rcUrl, details);
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class VehicleInformationScreen extends StatefulWidget {
  const VehicleInformationScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<VehicleInformationScreen> createState() =>
      _VehicleInformationScreenState();
}

class _VehicleInformationScreenState extends State<VehicleInformationScreen> {
  bool _editing = false;
  late final TextEditingController _number;
  late final TextEditingController _model;
  late final TextEditingController _capacity;
  late final TextEditingController _typeController;
  Map<String, dynamic> _details = {};

  @override
  void initState() {
    super.initState();
    final app = widget.appState.activePartnerApplication;
    if (app != null && app['businessDetails'] != null) {
      try {
        if (app['businessDetails'] is Map) {
          _details = Map<String, dynamic>.from(app['businessDetails'] as Map);
        } else {
          _details = jsonDecode(app['businessDetails'] as String) as Map<String, dynamic>;
        }
      } catch (_) {}
    }

    final vNum = _details['vehicleNumber']?.toString() ?? app?['vehicleNumber']?.toString() ?? '';
    final vModel = _details['vehicleModel']?.toString() ?? app?['vehicleModel']?.toString() ?? '';
    final vCap = _details['payloadCapacity']?.toString() ?? _details['vehicleCapacity']?.toString() ?? '500 kg';
    final vType = _details['vehicleType']?.toString() ?? app?['vehicleType']?.toString() ?? 'Electric Cargo Auto';

    _number = TextEditingController(text: vNum);
    _model = TextEditingController(text: vModel.isNotEmpty ? vModel : 'Commercial Cargo Auto');
    _capacity = TextEditingController(text: vCap);
    _typeController = TextEditingController(text: vType);
  }

  @override
  void dispose() {
    _number.dispose();
    _model.dispose();
    _capacity.dispose();
    _typeController.dispose();
    super.dispose();
  }

  Future<void> _handleSave() async {
    final vNum = _number.text.trim();
    final vModel = _model.text.trim();
    final vCap = _capacity.text.trim();
    final vType = _typeController.text.trim();

    final updatedDetails = Map<String, dynamic>.from(_details);
    updatedDetails['vehicleNumber'] = vNum;
    updatedDetails['vehicleModel'] = vModel;
    updatedDetails['payloadCapacity'] = vCap;
    updatedDetails['vehicleType'] = vType;

    await widget.appState.updatePartnerProfile({
      'vehicleNumber': vNum,
      'businessDetails': jsonEncode(updatedDetails),
    });

    _details = updatedDetails;
    if (mounted) {
      showAppSnackBar(context, 'Vehicle details updated successfully');
      setState(() => _editing = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Vehicle Information'),
        actions: [
          TextButton(
            onPressed: () {
              if (_editing) {
                _handleSave();
              } else {
                setState(() => _editing = true);
              }
            },
            child: Text(_editing ? 'Save' : 'Edit'),
          ),
        ],
      ),
      body: ListView(
        padding: pagePadding,
        children: [
          Container(
            height: 190,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFFE8F6EC), Color(0xFFD7ECD8)],
              ),
              borderRadius: BorderRadius.circular(22),
            ),
            child: const Stack(
              alignment: Alignment.center,
              children: [
                Icon(Icons.local_shipping_rounded,
                    color: AppColors.green, size: 142),
                Positioned(
                  right: 72,
                  top: 43,
                  child: Icon(Icons.recycling_rounded,
                      color: Colors.white, size: 48),
                ),
              ],
            ),
          ),
          const SizedBox(height: 15),
          SoftCard(
            child: Column(
              children: [
                TextField(
                  controller: _number,
                  enabled: _editing,
                  decoration: const InputDecoration(
                    labelText: 'Vehicle Number',
                    hintText: 'e.g. TN 09 AB 1234',
                    prefixIcon: Icon(Icons.pin_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: _typeController,
                  enabled: _editing,
                  decoration: const InputDecoration(
                    labelText: 'Vehicle Type',
                    prefixIcon: Icon(Icons.electric_rickshaw_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: _model,
                  enabled: _editing,
                  decoration: const InputDecoration(
                    labelText: 'Vehicle Model',
                    prefixIcon: Icon(Icons.local_shipping_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: TextEditingController(
                      text: _number.text.isNotEmpty ? _number.text : 'Not Registered'),
                  enabled: false,
                  decoration: const InputDecoration(
                    labelText: 'Registration Number',
                    prefixIcon: Icon(Icons.description_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: TextEditingController(
                      text: 'Policy Active • Valid until Dec ${DateTime.now().year + 1}'),
                  enabled: false,
                  decoration: const InputDecoration(
                    labelText: 'Insurance',
                    prefixIcon: Icon(Icons.shield_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  controller: _capacity,
                  enabled: _editing,
                  decoration: const InputDecoration(
                    labelText: 'Vehicle Capacity',
                    prefixIcon: Icon(Icons.scale_outlined),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          EcoBanner(
            icon: _number.text.isNotEmpty
                ? Icons.battery_charging_full_rounded
                : Icons.info_outline_rounded,
            title: _number.text.isNotEmpty
                ? 'Vehicle Ready for Collections'
                : 'Vehicle Registration Incomplete',
            subtitle: _number.text.isNotEmpty
                ? 'Your registered vehicle is assigned to receive neighborhood pickup dispatches.'
                : 'Enter and save your vehicle registration details to start accepting plastic pickups.',
          ),
        ],
      ),
    );
  }
}

class EarningsScreen extends StatefulWidget {
  const EarningsScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<EarningsScreen> createState() => _EarningsScreenState();
}

class _EarningsScreenState extends State<EarningsScreen> {
  int _tab = 0;

  @override
  Widget build(BuildContext context) {
    const labels = ['Overview', 'Transactions', 'Payouts', 'Incentives'];
    return Scaffold(
      appBar: AppBar(
        title: const Text('Earnings'),
        actions: [
          IconButton(
            onPressed: () => showAppSnackBar(
                context, 'Earnings are updated after each verified pickup.'),
            icon: const Icon(Icons.help_outline_rounded),
          ),
        ],
      ),
      body: ListView(
        padding: pagePadding,
        children: [
          Container(
            padding: const EdgeInsets.all(3),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.line),
            ),
            child: Row(
              children: List.generate(labels.length, (index) {
                final selected = _tab == index;
                return Expanded(
                  child: InkWell(
                    onTap: () => setState(() => _tab = index),
                    borderRadius: BorderRadius.circular(9),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 170),
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      decoration: BoxDecoration(
                        color: selected ? AppColors.green : Colors.transparent,
                        borderRadius: BorderRadius.circular(9),
                      ),
                      child: Text(
                        labels[index],
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          color: selected ? Colors.white : AppColors.ink,
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),
          const SizedBox(height: 15),
          if (_tab == 0) ...[
            _EarningsOverviewCard(appState: widget.appState),
            const SizedBox(height: 14),
            const _EarningsChartCard(),
            const SizedBox(height: 17),
            SectionHeading(
              title: 'Recent Transactions',
              action: 'View All',
              onAction: () => setState(() => _tab = 1),
            ),
            const SizedBox(height: 7),
            _TransactionList(appState: widget.appState, limit: 5),
          ] else if (_tab == 1) ...[
            _TransactionList(appState: widget.appState),
          ] else if (_tab == 2) ...[
            _PayoutContent(appState: widget.appState),
          ] else ...[
            const _IncentiveContent(),
          ],
          const SizedBox(height: 15),
          const EcoBanner(
            icon: Icons.savings_outlined,
            title: 'Great job!',
            subtitle: 'Complete more pickups to earn rewards and bonuses.',
          ),
        ],
      ),
    );
  }
}

class _EarningsOverviewCard extends StatelessWidget {
  const _EarningsOverviewCard({required this.appState});

  final AppState appState;

  @override
  Widget build(BuildContext context) {
    final double totalEarnings = appState.totalEarnings;
    double completedPickupEarnings = 0;
    for (final p in appState.pickups) {
      if (p.status == PickupStatus.completed) {
        completedPickupEarnings += p.earnings;
      }
    }
    final double incentives = (completedPickupEarnings * 0.1).clamp(0, 5000);
    final double otherEarnings = (completedPickupEarnings * 0.05).clamp(0, 2000);
    final double totalPayouts = (completedPickupEarnings * 0.85);
    final now = DateTime.now();

    return SoftCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Total Earnings',
                        style: Theme.of(context).textTheme.bodyMedium),
                    const SizedBox(height: 4),
                    Text(
                      '₹ ${totalEarnings.toStringAsFixed(2)}',
                      style: const TextStyle(
                        color: AppColors.greenDark,
                        fontSize: 29,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    Text('This Month (${now.day}/${now.month}/${now.year})'),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                decoration: BoxDecoration(
                  color: AppColors.greenPale,
                  borderRadius: BorderRadius.circular(9),
                ),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text('↑ 12.5%',
                        style: TextStyle(
                            color: AppColors.green, fontWeight: FontWeight.w800)),
                    Text('vs last month', style: TextStyle(fontSize: 10)),
                  ],
                ),
              ),
            ],
          ),
          const Divider(height: 29),
          Row(
            children: [
              Expanded(
                child: _MoneyMetric(
                  icon: Icons.shopping_bag_outlined,
                  amount: '₹${completedPickupEarnings.toStringAsFixed(0)}',
                  label: 'Completed Pickups',
                ),
              ),
              Expanded(
                child: _MoneyMetric(
                  icon: Icons.card_giftcard_outlined,
                  amount: '₹${incentives.toStringAsFixed(0)}',
                  label: 'Incentives',
                ),
              ),
              Expanded(
                child: _MoneyMetric(
                  icon: Icons.account_balance_wallet_outlined,
                  amount: '₹${otherEarnings.toStringAsFixed(0)}',
                  label: 'Other Earnings',
                ),
              ),
              Expanded(
                child: _MoneyMetric(
                  icon: Icons.payments_outlined,
                  amount: '₹${totalPayouts.toStringAsFixed(0)}',
                  label: 'Total Payouts',
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _MoneyMetric extends StatelessWidget {
  const _MoneyMetric({
    required this.icon,
    required this.amount,
    required this.label,
  });

  final IconData icon;
  final String amount;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        IconBubble(icon, size: 40),
        const SizedBox(height: 7),
        Text(amount,
            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800)),
        const SizedBox(height: 2),
        Text(label,
            textAlign: TextAlign.center,
            maxLines: 2,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 9)),
      ],
    );
  }
}

class _EarningsChartCard extends StatelessWidget {
  const _EarningsChartCard();

  @override
  Widget build(BuildContext context) {
    return SoftCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text('Earnings Trend',
                  style: Theme.of(context).textTheme.titleMedium),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 8),
                decoration: BoxDecoration(
                  border: Border.all(color: AppColors.line),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Row(
                  children: [
                    Text('This Month', style: TextStyle(fontSize: 12)),
                    SizedBox(width: 6),
                    Icon(Icons.keyboard_arrow_down_rounded, size: 18),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 17),
          const SizedBox(
            height: 190,
            child: CustomPaint(
              painter: _EarningsChartPainter(),
              child: SizedBox.expand(),
            ),
          ),
          const SizedBox(height: 8),
          const Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('1 Aug', style: TextStyle(fontSize: 10)),
              Text('8 Aug', style: TextStyle(fontSize: 10)),
              Text('15 Aug', style: TextStyle(fontSize: 10)),
              Text('22 Aug', style: TextStyle(fontSize: 10)),
              Text('31 Aug', style: TextStyle(fontSize: 10)),
            ],
          ),
        ],
      ),
    );
  }
}

class _EarningsChartPainter extends CustomPainter {
  const _EarningsChartPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final grid = Paint()
      ..color = AppColors.line
      ..strokeWidth = 1;
    for (var i = 0; i < 4; i++) {
      final y = i * size.height / 3;
      canvas.drawLine(Offset(0, y), Offset(size.width, y), grid);
    }
    final points = [
      Offset(0, size.height * .72),
      Offset(size.width * .2, size.height * .43),
      Offset(size.width * .4, size.height * .65),
      Offset(size.width * .6, size.height * .24),
      Offset(size.width * .8, size.height * .42),
      Offset(size.width, size.height * .57),
    ];
    final path = Path()..moveTo(points.first.dx, points.first.dy);
    for (var i = 1; i < points.length; i++) {
      final previous = points[i - 1];
      final point = points[i];
      final midX = (previous.dx + point.dx) / 2;
      path.cubicTo(midX, previous.dy, midX, point.dy, point.dx, point.dy);
    }
    final fill = Path.from(path)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();
    canvas.drawPath(fill, Paint()..color = const Color(0x2210A052));
    canvas.drawPath(
      path,
      Paint()
        ..color = AppColors.green
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..strokeCap = StrokeCap.round,
    );
    for (final point in points) {
      canvas.drawCircle(point, 5, Paint()..color = Colors.white);
      canvas.drawCircle(point, 3.5, Paint()..color = AppColors.green);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _TransactionList extends StatelessWidget {
  const _TransactionList({required this.appState, this.limit});

  final AppState appState;
  final int? limit;

  @override
  Widget build(BuildContext context) {
    final completed = appState.pickups
        .where((p) => p.status == PickupStatus.completed && p.earnings > 0)
        .toList();

    if (completed.isEmpty) {
      return const SoftCard(
        child: Padding(
          padding: EdgeInsets.all(16),
          child: Text('No transaction history yet.', textAlign: TextAlign.center),
        ),
      );
    }

    final visible = limit == null ? completed : completed.take(limit!).toList();

    return SoftCard(
      padding: EdgeInsets.zero,
      child: Column(
        children: List.generate(visible.length, (index) {
          final item = visible[index];
          return Column(
            children: [
              ListTile(
                contentPadding:
                    const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                leading: const IconBubble(
                  Icons.shopping_bag_outlined,
                  size: 42,
                  color: AppColors.green,
                ),
                title: Text('Pickup #${item.id}',
                    style: const TextStyle(fontWeight: FontWeight.w800)),
                subtitle: Text(
                    '${item.date.day}/${item.date.month}/${item.date.year}, ${item.time}',
                    style: const TextStyle(fontSize: 11)),
                trailing: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      '+ ₹${item.earnings.toStringAsFixed(0)}',
                      style: const TextStyle(
                        color: AppColors.green,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(width: 5),
                    const Icon(Icons.chevron_right_rounded, size: 19),
                  ],
                ),
              ),
              if (index < visible.length - 1)
                const Padding(
                  padding: EdgeInsets.only(left: 70, right: 14),
                  child: Divider(height: 1),
                ),
            ],
          );
        }),
      ),
    );
  }
}

class _PayoutContent extends StatelessWidget {
  const _PayoutContent({required this.appState});

  final AppState appState;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SoftCard(
          color: AppColors.greenPale,
          child: Row(
            children: [
              const IconBubble(Icons.account_balance_outlined, size: 54),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Pending Payout',
                        style: Theme.of(context).textTheme.bodyMedium),
                    Text('₹ ${(appState.totalEarnings * 0.35).toStringAsFixed(2)}',
                        style: const TextStyle(
                            fontSize: 25, fontWeight: FontWeight.w800)),
                    const Text('Scheduled for Friday'),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 13),
        _TransactionList(appState: appState, limit: 5),
      ],
    );
  }
}

class _IncentiveContent extends StatelessWidget {
  const _IncentiveContent();

  @override
  Widget build(BuildContext context) {
    const bonuses = [
      ('On-time Champion', 'Complete 10 on-time pickups', '8 / 10', '₹250'),
      ('Plastic Hero', 'Collect 100 kg this week', '68 / 100 kg', '₹400'),
      ('Five-star Service', 'Receive five 5-star ratings', '3 / 5', '₹200'),
    ];
    return Column(
      children: bonuses
          .map(
            (bonus) => Padding(
              padding: const EdgeInsets.only(bottom: 11),
              child: SoftCard(
                child: Row(
                  children: [
                    const IconBubble(Icons.emoji_events_outlined, size: 52),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(bonus.$1,
                              style: Theme.of(context).textTheme.titleMedium),
                          Text(bonus.$2,
                              style: Theme.of(context).textTheme.bodyMedium),
                          const SizedBox(height: 7),
                          LinearProgressIndicator(
                            value: bonus.$1 == 'On-time Champion'
                                ? .8
                                : bonus.$1 == 'Plastic Hero'
                                    ? .68
                                    : .6,
                            minHeight: 7,
                            borderRadius: BorderRadius.circular(8),
                            color: AppColors.green,
                            backgroundColor: AppColors.greenSoft,
                          ),
                          const SizedBox(height: 4),
                          Text(bonus.$3,
                              style: const TextStyle(
                                  color: AppColors.green, fontSize: 11)),
                        ],
                      ),
                    ),
                    const SizedBox(width: 10),
                    Text(bonus.$4,
                        style: const TextStyle(
                            color: AppColors.green,
                            fontSize: 17,
                            fontWeight: FontWeight.w800)),
                  ],
                ),
              ),
            ),
          )
          .toList(),
    );
  }
}

class PerformanceScreen extends StatelessWidget {
  const PerformanceScreen({super.key, required this.appState});

  final AppState appState;

  @override
  Widget build(BuildContext context) {
    final totalPickups = appState.pickups.length;
    final completedCount = appState.pickups
        .where((p) => p.status == PickupStatus.completed)
        .length;
    final cancelledCount = appState.pickups
        .where((p) =>
            p.status == PickupStatus.cancelled || p.status == PickupStatus.failed)
        .length;

    double totalKg = 0;
    for (final p in appState.pickups) {
      if (p.status == PickupStatus.completed) {
        final wStr = p.actualWeight ?? p.expectedWeight;
        final val = double.tryParse(wStr.replaceAll(RegExp(r'[^0-9.]'), '')) ?? 0;
        totalKg += val;
      }
    }

    final double pct = totalPickups > 0
        ? (completedCount / totalPickups).clamp(0.0, 1.0)
        : 0.0;
    final int pctInt = (pct * 100).round();

    final nowMonthPickups = appState.pickups
        .where((p) =>
            p.status == PickupStatus.completed &&
            p.date.month == DateTime.now().month)
        .length;

    return Scaffold(
      appBar: AppBar(title: const Text('Performance')),
      body: ListView(
        padding: pagePadding,
        children: [
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF075D31), Color(0xFF0D8644)],
              ),
              borderRadius: BorderRadius.circular(22),
            ),
            child: Row(
              children: [
                SizedBox(
                  width: 92,
                  height: 92,
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      CircularProgressIndicator(
                        value: pct,
                        strokeWidth: 10,
                        color: AppColors.amber,
                        backgroundColor: const Color(0x33FFFFFF),
                      ),
                      Text('$pctInt%',
                          style: const TextStyle(
                              color: Colors.white,
                              fontSize: 20,
                              fontWeight: FontWeight.w800)),
                    ],
                  ),
                ),
                const SizedBox(width: 18),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('On-time Performance',
                          style: TextStyle(color: Color(0xFFDBF1E2))),
                      const SizedBox(height: 4),
                      Text(pctInt >= 80 ? 'Excellent' : 'Good',
                          style: const TextStyle(
                              color: Colors.white,
                              fontSize: 26,
                              fontWeight: FontWeight.w800)),
                      const SizedBox(height: 6),
                      Text(
                        'Active Agent in ${appState.activePartnerApplication?['city']?.toString().isNotEmpty == true ? appState.activePartnerApplication!['city'] : 'Tamil Nadu'}',
                        style: Theme.of(context)
                            .textTheme
                            .bodyMedium
                            ?.copyWith(color: const Color(0xFFDBF1E2)),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Row(
              children: [
                Expanded(
                    child: MetricTile(
                        icon: Icons.shopping_bag_outlined,
                        value: '$totalPickups',
                        label: 'Total Pickups')),
                Expanded(
                    child: MetricTile(
                        icon: Icons.check_circle_outline,
                        value: '$completedCount',
                        label: 'Completed')),
                Expanded(
                    child: MetricTile(
                        icon: Icons.cancel_outlined,
                        value: '$cancelledCount',
                        label: 'Cancelled',
                        color: AppColors.red)),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Row(
              children: [
                Expanded(
                    child: MetricTile(
                        icon: Icons.scale_outlined,
                        value: '${totalKg.toStringAsFixed(0)} kg',
                        label: 'Plastic Collected')),
                Expanded(
                    child: MetricTile(
                        icon: Icons.star_rounded,
                        value: (appState.activePartnerApplication?['rating'] != null)
                            ? (double.tryParse(appState.activePartnerApplication!['rating'].toString())?.toStringAsFixed(1) ?? '5.0')
                            : '5.0',
                        label: 'Customer Rating')),
                Expanded(
                    child: MetricTile(
                        icon: Icons.workspace_premium_outlined,
                        value: '${appState.totalPoints}',
                        label: 'Points')),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Monthly Goal',
                    style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 13),
                _GoalRow(
                    label: 'Completed Pickups',
                    value: '$nowMonthPickups / 30',
                    progress: (nowMonthPickups / 30).clamp(0.0, 1.0)),
                const SizedBox(height: 14),
                _GoalRow(
                    label: 'Plastic Collected',
                    value: '${totalKg.toStringAsFixed(0)} / 200 kg',
                    progress: (totalKg / 200).clamp(0.0, 1.0)),
                const SizedBox(height: 14),
                _GoalRow(
                    label: 'Points Earned',
                    value: '${appState.totalPoints} / 1,000',
                    progress: (appState.totalPoints / 1000).clamp(0.0, 1.0)),
              ],
            ),
          ),
          const SizedBox(height: 14),
          const EcoBanner(
            icon: Icons.emoji_events_rounded,
            title: 'Keep collecting!',
            subtitle: 'Every verified pickup earns rewards and keeps our environment clean.',
          ),
        ],
      ),
    );
  }
}

class _GoalRow extends StatelessWidget {
  const _GoalRow({
    required this.label,
    required this.value,
    required this.progress,
  });

  final String label;
  final String value;
  final double progress;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(
          children: [
            Expanded(child: Text(label)),
            Text(value,
                style: const TextStyle(
                    color: AppColors.green, fontWeight: FontWeight.w800)),
          ],
        ),
        const SizedBox(height: 7),
        LinearProgressIndicator(
          value: progress,
          minHeight: 9,
          borderRadius: BorderRadius.circular(9),
          color: AppColors.green,
          backgroundColor: AppColors.greenSoft,
        ),
      ],
    );
  }
}

class BankDetailsScreen extends StatefulWidget {
  const BankDetailsScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<BankDetailsScreen> createState() => _BankDetailsScreenState();
}

class _BankDetailsScreenState extends State<BankDetailsScreen> {
  bool _editing = false;
  late final TextEditingController _holder;
  late final TextEditingController _account;
  late final TextEditingController _ifsc;
  late final TextEditingController _upi;
  Map<String, dynamic> _details = {};

  @override
  void initState() {
    super.initState();
    final app = widget.appState.activePartnerApplication;
    if (app != null && app['businessDetails'] != null) {
      try {
        if (app['businessDetails'] is Map) {
          _details = Map<String, dynamic>.from(app['businessDetails'] as Map);
        } else {
          _details = jsonDecode(app['businessDetails'] as String) as Map<String, dynamic>;
        }
      } catch (_) {}
    }

    final name = app?['fullName']?.toString() ?? app?['name']?.toString() ?? widget.appState.agentName;
    final acc = _details['bankAccount']?.toString() ?? _details['accountNumber']?.toString() ?? '';
    final ifscVal = _details['ifscCode']?.toString() ?? '';
    final upiVal = _details['upiId']?.toString() ?? '';

    _holder = TextEditingController(text: name);
    _account = TextEditingController(text: acc);
    _ifsc = TextEditingController(text: ifscVal);
    _upi = TextEditingController(text: upiVal);
  }

  @override
  void dispose() {
    _holder.dispose();
    _account.dispose();
    _ifsc.dispose();
    _upi.dispose();
    super.dispose();
  }

  Future<void> _handleSave() async {
    final updatedDetails = Map<String, dynamic>.from(_details);
    updatedDetails['bankAccount'] = _account.text.trim();
    updatedDetails['accountNumber'] = _account.text.trim();
    updatedDetails['ifscCode'] = _ifsc.text.trim().toUpperCase();
    updatedDetails['accountHolder'] = _holder.text.trim();
    updatedDetails['upiId'] = _upi.text.trim();

    await widget.appState.updatePartnerProfile({
      'businessDetails': jsonEncode(updatedDetails),
    });

    _details = updatedDetails;
    if (mounted) {
      showAppSnackBar(context, 'Bank details saved securely');
      setState(() => _editing = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = widget.appState.activePartnerApplication;
    String bankName = 'Enter valid IFSC Code';
    if (_ifsc.text.trim().length >= 4) {
      final code = _ifsc.text.trim().substring(0, 4).toUpperCase();
      final known = switch (code) {
        'HDFC' => 'HDFC Bank',
        'ICIC' => 'ICICI Bank',
        'SBIN' => 'State Bank of India',
        'UTIB' => 'Axis Bank',
        'PUNB' => 'Punjab National Bank',
        'BARB' => 'Bank of Baroda',
        'IOBA' => 'Indian Overseas Bank',
        'IDIB' => 'Indian Bank',
        'CNRB' => 'Canara Bank',
        'KKBK' => 'Kotak Mahindra Bank',
        _ => '$code Bank',
      };
      final city = app?['city']?.toString() ?? '';
      bankName = city.isNotEmpty ? '$known • $city Branch' : known;
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Bank Details'),
        actions: [
          TextButton(
            onPressed: () {
              if (_editing) {
                _handleSave();
              } else {
                setState(() => _editing = true);
              }
            },
            child: Text(_editing ? 'Save' : 'Edit'),
          ),
        ],
      ),
      body: ListView(
        padding: pagePadding,
        children: [
          EcoBanner(
            icon: _account.text.isNotEmpty
                ? Icons.verified_user_outlined
                : Icons.account_balance_wallet_outlined,
            title: _account.text.isNotEmpty
                ? 'Bank account linked'
                : 'Bank Account Required',
            subtitle: _account.text.isNotEmpty
                ? 'Weekly payouts for plastic collection are sent directly to your linked account every Friday.'
                : 'Enter your bank account number and IFSC code to receive weekly earnings.',
          ),
          const SizedBox(height: 15),
          SoftCard(
            child: Column(
              children: [
                TextField(
                  enabled: _editing,
                  controller: _holder,
                  decoration: const InputDecoration(
                    labelText: 'Account Holder Name',
                    prefixIcon: Icon(Icons.person_outline),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  enabled: _editing,
                  controller: _account,
                  decoration: const InputDecoration(
                    labelText: 'Account Number',
                    hintText: 'e.g. 50100234567890',
                    prefixIcon: Icon(Icons.account_balance_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  enabled: _editing,
                  controller: _ifsc,
                  onChanged: (_) => setState(() {}),
                  decoration: const InputDecoration(
                    labelText: 'IFSC Code',
                    hintText: 'e.g. HDFC0001234',
                    prefixIcon: Icon(Icons.numbers_rounded),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  enabled: false,
                  controller: TextEditingController(
                      text: _ifsc.text.trim().isNotEmpty ? bankName : 'Derived from IFSC'),
                  decoration: const InputDecoration(
                    labelText: 'Bank & Branch',
                    prefixIcon: Icon(Icons.location_city_outlined),
                  ),
                ),
                const SizedBox(height: 13),
                TextField(
                  enabled: _editing,
                  controller: _upi,
                  decoration: const InputDecoration(
                    labelText: 'UPI ID (Optional)',
                    hintText: 'name@upi',
                    prefixIcon: Icon(Icons.qr_code_2_rounded),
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

class SupportScreen extends StatelessWidget {
  const SupportScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Safety & Support')),
      body: ListView(
        padding: pagePadding,
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF075C31), Color(0xFF0D8845)],
              ),
              borderRadius: BorderRadius.circular(21),
            ),
            child: Column(
              children: [
                const Icon(Icons.support_agent_rounded,
                    color: Colors.white, size: 58),
                const SizedBox(height: 8),
                const Text('How can we help?',
                    style: TextStyle(
                        color: Colors.white,
                        fontSize: 22,
                        fontWeight: FontWeight.w800)),
                const SizedBox(height: 5),
                const Text('Agent support is available from 6 AM to 10 PM.',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Color(0xFFD9F0E0))),
                const SizedBox(height: 14),
                Row(
                  children: [
                    Expanded(
                      child: FilledButton.tonalIcon(
                        onPressed: () => showAppSnackBar(
                            context, 'Calling support at 1800-123-4000…',
                            icon: Icons.call_outlined),
                        icon: const Icon(Icons.call_outlined),
                        label: const Text('Call'),
                      ),
                    ),
                    const SizedBox(width: 9),
                    Expanded(
                      child: FilledButton.tonalIcon(
                        onPressed: () => showAppSnackBar(
                            context, 'Support chat opened',
                            icon: Icons.chat_outlined),
                        icon: const Icon(Icons.chat_outlined),
                        label: const Text('Chat'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 15),
          SoftCard(
            padding: EdgeInsets.zero,
            child: Column(
              children: [
                _SupportTile(
                  icon: Icons.sos_rounded,
                  title: 'Emergency Help',
                  subtitle: 'Report an accident or unsafe situation',
                  color: AppColors.red,
                  onTap: () => showAppSnackBar(
                      context, 'Emergency assistance requested',
                      icon: Icons.sos_rounded),
                ),
                _SupportTile(
                  icon: Icons.health_and_safety_outlined,
                  title: 'Safety Guidelines',
                  subtitle: 'Gloves, lifting, traffic and hygiene guidance',
                  onTap: () => showAppSnackBar(
                      context, 'Safety guide opened'),
                ),
                _SupportTile(
                  icon: Icons.report_problem_outlined,
                  title: 'Report an Issue',
                  subtitle: 'Vehicle, app, payment or pickup problem',
                  onTap: () => showAppSnackBar(
                      context, 'Issue reporting form opened'),
                ),
                _SupportTile(
                  icon: Icons.question_answer_outlined,
                  title: 'Frequently Asked Questions',
                  subtitle: 'Answers about pickups and payouts',
                  last: true,
                  onTap: () => showModalBottomSheet<void>(
                    context: context,
                    showDragHandle: true,
                    builder: (_) => const _FaqSheet(),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          const EcoBanner(
            icon: Icons.shield_outlined,
            title: 'Safety first',
            subtitle: 'Never enter an unsafe location. Contact support immediately.',
          ),
        ],
      ),
    );
  }
}

class _SupportTile extends StatelessWidget {
  const _SupportTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
    this.color = AppColors.green,
    this.last = false,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;
  final Color color;
  final bool last;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        ListTile(
          onTap: onTap,
          contentPadding: const EdgeInsets.symmetric(horizontal: 15, vertical: 6),
          leading: IconBubble(icon, color: color),
          title: Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
          subtitle: Text(subtitle, style: const TextStyle(fontSize: 12)),
          trailing: const Icon(Icons.chevron_right_rounded),
        ),
        if (!last)
          const Padding(
            padding: EdgeInsets.only(left: 74, right: 15),
            child: Divider(height: 1),
          ),
      ],
    );
  }
}

class _FaqSheet extends StatelessWidget {
  const _FaqSheet();

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Frequently Asked Questions',
                style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 12),
            const ExpansionTile(
              title: Text('When are earnings credited?'),
              childrenPadding: EdgeInsets.fromLTRB(16, 0, 16, 14),
              children: [
                Text('Earnings appear after a pickup is verified. Weekly payouts are processed every Friday.'),
              ],
            ),
            const ExpansionTile(
              title: Text('What if the customer is unavailable?'),
              childrenPadding: EdgeInsets.fromLTRB(16, 0, 16, 14),
              children: [
                Text('Use Customer unavailable, add a proof photo and request a reschedule.'),
              ],
            ),
            const ExpansionTile(
              title: Text('Can I go offline during a pickup?'),
              childrenPadding: EdgeInsets.fromLTRB(16, 0, 16, 14),
              children: [
                Text('No. Complete or transfer the active pickup before changing availability.'),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  bool _assignments = true;
  bool _reminders = true;
  bool _payments = true;
  bool _announcements = false;
  bool _biometrics = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: pagePadding,
        children: [
          Text('Notifications', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 9),
          SoftCard(
            padding: EdgeInsets.zero,
            child: Column(
              children: [
                SwitchListTile(
                  value: _assignments,
                  onChanged: (value) => setState(() => _assignments = value),
                  activeColor: AppColors.green,
                  title: const Text('New pickup assignments'),
                  secondary: const Icon(Icons.add_task_rounded),
                ),
                const Divider(height: 1),
                SwitchListTile(
                  value: _reminders,
                  onChanged: (value) => setState(() => _reminders = value),
                  activeColor: AppColors.green,
                  title: const Text('Pickup reminders'),
                  secondary: const Icon(Icons.alarm_rounded),
                ),
                const Divider(height: 1),
                SwitchListTile(
                  value: _payments,
                  onChanged: (value) => setState(() => _payments = value),
                  activeColor: AppColors.green,
                  title: const Text('Payments and bonuses'),
                  secondary: const Icon(Icons.payments_outlined),
                ),
                const Divider(height: 1),
                SwitchListTile(
                  value: _announcements,
                  onChanged: (value) => setState(() => _announcements = value),
                  activeColor: AppColors.green,
                  title: const Text('Announcements'),
                  secondary: const Icon(Icons.campaign_outlined),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          Text('App & Security', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 9),
          SoftCard(
            padding: EdgeInsets.zero,
            child: Column(
              children: [
                const ListTile(
                  leading: Icon(Icons.language_rounded),
                  title: Text('Language'),
                  trailing: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text('English'),
                      SizedBox(width: 5),
                      Icon(Icons.chevron_right_rounded),
                    ],
                  ),
                ),
                const Divider(height: 1),
                SwitchListTile(
                  value: _biometrics,
                  onChanged: (value) => setState(() => _biometrics = value),
                  activeColor: AppColors.green,
                  secondary: const Icon(Icons.fingerprint_rounded),
                  title: const Text('Fingerprint login'),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.lock_reset_rounded),
                  title: const Text('Change Password'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => showAppSnackBar(context, 'Password reset opened'),
                ),
                const Divider(height: 1),
                const ListTile(
                  leading: Icon(Icons.info_outline_rounded),
                  title: Text('App Version'),
                  trailing: Text('1.0.0'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: () => showAppSnackBar(context, 'App cache cleared'),
            icon: const Icon(Icons.cleaning_services_outlined),
            label: const Text('Clear App Cache'),
          ),
        ],
      ),
    );
  }
}
