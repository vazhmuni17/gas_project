import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../../core/app_theme.dart';
import '../../models/partner_profile.dart';
import '../../services/api_service.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final profile = controller.profile;
    

    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: controller.refreshAll,
        color: AppColors.red,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(20, 20, 20, 30),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Expanded(
                    child: Text(
                      'Profile',
                      style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900),
                    ),
                  ),
                  IconButton(
                    tooltip: 'Refresh profile',
                    onPressed: controller.loading ? null : controller.refreshAll,
                    icon: const Icon(Icons.refresh_rounded, size: 27),
                  ),
                  Stack(
                    clipBehavior: Clip.none,
                    children: [
                      IconButton(
                        onPressed: () => Navigator.of(context).pushNamed('/notifications'),
                        icon: const Icon(Icons.notifications_none_rounded, size: 29),
                      ),
                      if (controller.unreadNotificationCount > 0)
                        const Positioned(
                          right: 7,
                          top: 7,
                          child: CircleAvatar(radius: 5, backgroundColor: AppColors.red),
                        ),
                    ],
                  ),
                ],
              ),
              if (controller.errorMessage != null) ...[
                const SizedBox(height: 12),
                ErrorBanner(
                  message: controller.errorMessage!,
                  onRetry: controller.refreshAll,
                ),
              ],
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [AppColors.red, AppColors.darkRed],
                  ),
                  borderRadius: BorderRadius.circular(22),
                ),
                child: Row(
                  children: [
                    DriverAvatar(
                      avatarUrl: profile?.avatarUrl,
                      name: profile?.displayName ?? 'Delivery Partner',
                      radius: 38,
                      showBadge: true,
                      badgeIcon: Icons.camera_alt_rounded,
                      onTap: () => _showPhotoOptions(context, controller, profile),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Flexible(
                                child: Text(
                                  profile?.displayName ?? 'Delivery Partner',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 19,
                                    fontWeight: FontWeight.w900,
                                  ),
                                ),
                              ),
                              if (_isApproved(profile)) ...[
                                const SizedBox(width: 6),
                                const Icon(
                                  Icons.verified_rounded,
                                  color: Colors.white,
                                  size: 17,
                                ),
                              ],
                            ],
                          ),
                          const SizedBox(height: 2),
                          Text(
                            _roleLabel(profile?.role),
                            style: const TextStyle(
                              color: Colors.white70,
                              fontSize: 13,
                            ),
                          ),
                          if (profile?.vehicleNumber.isNotEmpty == true) ...[
                            const SizedBox(height: 3),
                            Row(
                              children: [
                                const Icon(
                                  Icons.directions_car_filled_outlined,
                                  size: 13,
                                  color: Colors.white70,
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  profile!.vehicleNumber,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ],
                            ),
                          ],
                          if (profile?.email.isNotEmpty == true) ...[
                            const SizedBox(height: 3),
                            Text(
                              profile!.email,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(color: Colors.white, fontSize: 12),
                            ),
                          ],
                          if (profile?.mobile.isNotEmpty == true) ...[
                            const SizedBox(height: 2),
                            Text(
                              profile!.mobile,
                              style: const TextStyle(color: Colors.white, fontSize: 12),
                            ),
                          ],
                        ],
                      ),
                    ),
                    const SizedBox(width: 6),
                    const SizedBox(
                      width: 42,
                      child: Image(
                        image: AssetImage('assets/images/cylinder.png'),
                        fit: BoxFit.contain,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              AppCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SectionHeader(title: 'Live Performance'),
                    const SizedBox(height: 8),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceAround,
                      children: [
                        _Performance(
                          icon: Icons.calendar_month_outlined,
                          value: '${controller.orders.length}',
                          label: 'Assigned',
                          color: AppColors.red,
                        ),
                        const _PerformanceLine(),
                        _Performance(
                          icon: Icons.check_circle_outline,
                          value: '${controller.completedCount}',
                          label: 'Completed',
                          color: AppColors.green,
                        ),
                        const _PerformanceLine(),
                        _Performance(
                          icon: Icons.star_outline_rounded,
                          value: profile?.rating != null ? profile!.rating!.toStringAsFixed(1) : '—',
                          label: 'Rating',
                          color: AppColors.blue,
                        ),
                        const _PerformanceLine(),
                        _Performance(
                          icon: Icons.account_balance_wallet_outlined,
                          value: '₹${controller.totalEarnings}',
                          label: 'Earnings',
                          color: AppColors.orange,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              AppCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const IconBubble(
                          icon: Icons.delivery_dining_outlined,
                          color: AppColors.blue,
                          size: 38,
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'Vehicle Information',
                                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
                              ),
                              Text(
                                profile?.vehicleNumber.isNotEmpty == true
                                    ? profile!.vehicleNumber
                                    : 'No vehicle registered yet',
                                style: TextStyle(
                                  color: profile?.vehicleNumber.isNotEmpty == true
                                      ? AppColors.ink
                                      : AppColors.muted,
                                  fontSize: 13,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ],
                          ),
                        ),
                        OutlinedButton.icon(
                          onPressed: () => _showVehicleEditSheet(context, controller, profile),
                          icon: const Icon(Icons.edit_outlined, size: 15),
                          label: const Text('Edit'),
                          style: OutlinedButton.styleFrom(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                            minimumSize: Size.zero,
                            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                          ),
                        ),
                      ],
                    ),
                    const Divider(height: 20),
                    Row(
                      children: [
                        Expanded(
                          child: _VehicleStat(
                            label: 'Registration',
                            value: profile?.vehicleNumber.isNotEmpty == true
                                ? profile!.vehicleNumber
                                : 'Not set',
                          ),
                        ),
                        Container(width: 1, height: 32, color: AppColors.line),
                        Expanded(
                          child: _VehicleStat(
                            label: 'Driving License',
                            value: profile?.licenseNumber.isNotEmpty == true
                                ? profile!.licenseNumber
                                : 'Not set',
                          ),
                        ),
                        Container(width: 1, height: 32, color: AppColors.line),
                        Expanded(
                          child: _VehicleStat(
                            label: 'Service City',
                            value: profile?.city.isNotEmpty == true ? profile!.city : 'Default',
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              AppCard(
                padding: const EdgeInsets.symmetric(horizontal: 17, vertical: 6),
                child: Column(
                  children: [
                    _MenuItem(
                      icon: Icons.person_outline,
                      color: AppColors.red,
                      title: 'Personal Information',
                      subtitle: 'Loaded from your backend account',
                      onTap: () => _showDetails(
                        context,
                        'Personal Information',
                        _profileLines(profile),
                      ),
                    ),
                    const Divider(height: 1),
                    _MenuItem(
                      icon: Icons.delivery_dining_outlined,
                      color: AppColors.blue,
                      title: 'Vehicle Information',
                      subtitle: profile?.vehicleNumber.isNotEmpty == true
                          ? '${profile!.vehicleNumber} • Tap to edit'
                          : 'Tap to configure vehicle & license',
                      onTap: () => _showVehicleEditSheet(context, controller, profile),
                    ),
                    const Divider(height: 1),
                    _MenuItem(
                      icon: Icons.cloud_done_outlined,
                      color: AppColors.green,
                      title: 'Backend Account',
                      subtitle: controller.connected
                          ? 'Connected and synchronized'
                          : 'Connection unavailable',
                      onTap: () => _showDetails(
                        context,
                        'Backend Account',
                        _accountLines(profile, controller),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              AppCard(
                padding: const EdgeInsets.symmetric(horizontal: 17, vertical: 6),
                child: _MenuItem(
                  icon: Icons.logout_rounded,
                  color: AppColors.red,
                  title: 'Logout',
                  onTap: () async {
                    await controller.logout();
                    if (!context.mounted) return;
                    Navigator.of(context).pushNamedAndRemoveUntil('/login', (_) => false);
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  bool _isApproved(PartnerProfile? profile) {
    final status = profile?.status.toUpperCase() ?? '';
    return status == 'APPROVED' || status == 'ACTIVE';
  }

  String _roleLabel(String? role) {
    if (role == null || role.trim().isEmpty) return 'Delivery Partner';
    return role
        .toLowerCase()
        .split('_')
        .map((part) => part.isEmpty
            ? part
            : '${part[0].toUpperCase()}${part.substring(1)}')
        .join(' ');
  }

  List<String> _profileLines(PartnerProfile? profile) {
    if (profile == null) return const ['Profile data is unavailable.'];
    return [
      if (profile.name.isNotEmpty) 'Name: ${profile.name}',
      if (profile.mobile.isNotEmpty) 'Phone: ${profile.mobile}',
      if (profile.email.isNotEmpty) 'Email: ${profile.email}',
      if (profile.id.isNotEmpty) 'Driver ID: ${profile.id}',
      if (profile.city.isNotEmpty) 'City: ${profile.city}',
      if (profile.address.isNotEmpty) 'Address: ${profile.address}',
      if (profile.name.isEmpty &&
          profile.mobile.isEmpty &&
          profile.email.isEmpty &&
          profile.id.isEmpty)
        'Profile data is unavailable.',
    ];
  }

  List<String> _accountLines(PartnerProfile? profile, AppController controller) => [
        'Connection: ${controller.connected ? 'Live' : 'Offline'}',
        if (profile?.applicationNumber.isNotEmpty == true)
          'Application: ${profile!.applicationNumber}',
        if (profile?.status.isNotEmpty == true) 'Status: ${profile!.status}',
        if (controller.lastSyncAt != null)
          'Last sync: ${controller.lastSyncAt!.toLocal()}',
      ];

  void _showDetails(BuildContext context, String title, List<String> lines) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) => SafeArea(
        child: SingleChildScrollView(
          padding: EdgeInsets.only(
            left: 22,
            right: 22,
            top: 8,
            bottom: MediaQuery.of(context).viewInsets.bottom + 28,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900)),
              const SizedBox(height: 16),
              for (final line in lines) ...[
                Text(line, style: const TextStyle(fontSize: 16)),
                const Divider(height: 26),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _showPhotoOptions(
    BuildContext context,
    AppController controller,
    PartnerProfile? profile,
  ) async {
    final hasPhoto = profile?.avatarUrl.isNotEmpty == true;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (sheetContext) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Profile Photo',
                style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900),
              ),
              const SizedBox(height: 6),
              const Text(
                'Change or remove your profile picture. Live updates are synchronized with your account.',
                style: TextStyle(color: AppColors.muted, fontSize: 13),
              ),
              const SizedBox(height: 18),
              ListTile(
                leading: const IconBubble(
                  icon: Icons.camera_alt_outlined,
                  color: AppColors.red,
                  size: 40,
                ),
                title: const Text('Take Photo', style: TextStyle(fontWeight: FontWeight.w700)),
                subtitle: const Text('Capture a new photo with camera'),
                contentPadding: EdgeInsets.zero,
                onTap: () {
                  Navigator.of(sheetContext).pop();
                  _pickAndUploadPhoto(context, controller, ImageSource.camera);
                },
              ),
              const Divider(height: 1),
              ListTile(
                leading: const IconBubble(
                  icon: Icons.photo_library_outlined,
                  color: AppColors.blue,
                  size: 40,
                ),
                title: const Text('Choose from Gallery', style: TextStyle(fontWeight: FontWeight.w700)),
                subtitle: const Text('Select a photo from device storage'),
                contentPadding: EdgeInsets.zero,
                onTap: () {
                  Navigator.of(sheetContext).pop();
                  _pickAndUploadPhoto(context, controller, ImageSource.gallery);
                },
              ),
              if (hasPhoto) ...[
                const Divider(height: 1),
                ListTile(
                  leading: const IconBubble(
                    icon: Icons.delete_outline_rounded,
                    color: AppColors.red,
                    size: 40,
                  ),
                  title: const Text(
                    'Remove Profile Photo',
                    style: TextStyle(color: AppColors.red, fontWeight: FontWeight.w700),
                  ),
                  subtitle: const Text('Revert to default initials avatar'),
                  contentPadding: EdgeInsets.zero,
                  onTap: () {
                    Navigator.of(sheetContext).pop();
                    _removePhoto(context, controller);
                  },
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _pickAndUploadPhoto(
    BuildContext context,
    AppController controller,
    ImageSource source,
  ) async {
    try {
      final picker = ImagePicker();
      final picked = await picker.pickImage(
        source: source,
        maxWidth: 1024,
        maxHeight: 1024,
        imageQuality: 85,
      );
      if (picked == null) return;

      if (!context.mounted) return;
      showAppMessage(context, 'Uploading profile photo...');

      final bytes = await picked.readAsBytes();
      final url = await ApiService.uploadImage(bytes: bytes, filename: picked.name);

      await controller.updateProfileDetails(photoUrl: url);

      if (context.mounted) {
        showAppMessage(context, 'Profile photo updated successfully!');
      }
    } catch (e) {
      if (context.mounted) {
        showAppMessage(context, 'Failed to update photo: $e');
      }
    }
  }

  Future<void> _removePhoto(BuildContext context, AppController controller) async {
    try {
      showAppMessage(context, 'Removing profile photo...');
      await controller.updateProfileDetails(removePhoto: true);
      if (context.mounted) {
        showAppMessage(context, 'Profile photo removed.');
      }
    } catch (e) {
      if (context.mounted) {
        showAppMessage(context, 'Failed to remove photo: $e');
      }
    }
  }

  Future<void> _showVehicleEditSheet(
    BuildContext context,
    AppController controller,
    PartnerProfile? profile,
  ) async {
    final vehicleController = TextEditingController(text: profile?.vehicleNumber ?? '');
    final licenseController = TextEditingController(text: profile?.licenseNumber ?? '');
    final cityController = TextEditingController(text: profile?.city ?? '');
    final addressController = TextEditingController(text: profile?.address ?? '');

    bool saving = false;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (sheetContext) => StatefulBuilder(
        builder: (ctx, setSheetState) => Padding(
          padding: EdgeInsets.only(
            left: 22,
            right: 22,
            top: 10,
            bottom: MediaQuery.of(ctx).viewInsets.bottom + 28,
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    IconBubble(
                      icon: Icons.delivery_dining_outlined,
                      color: AppColors.blue,
                      size: 38,
                    ),
                    SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        'Vehicle & License Details',
                        style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                const Text(
                  'Update your delivery vehicle number and driving license. Data is synchronized live with the backend.',
                  style: TextStyle(color: AppColors.muted, fontSize: 13),
                ),
                const SizedBox(height: 20),
                TextField(
                  controller: vehicleController,
                  textCapitalization: TextCapitalization.characters,
                  decoration: const InputDecoration(
                    labelText: 'Vehicle Registration Number',
                    hintText: 'e.g. TN 09 AB 1234',
                    prefixIcon: Icon(Icons.directions_car_filled_outlined),
                  ),
                ),
                const SizedBox(height: 14),
                TextField(
                  controller: licenseController,
                  textCapitalization: TextCapitalization.characters,
                  decoration: const InputDecoration(
                    labelText: 'Driving License Number',
                    hintText: 'e.g. DL-0420110012345',
                    prefixIcon: Icon(Icons.badge_outlined),
                  ),
                ),
                const SizedBox(height: 14),
                TextField(
                  controller: cityController,
                  decoration: const InputDecoration(
                    labelText: 'City / Service Area',
                    hintText: 'e.g. Chennai',
                    prefixIcon: Icon(Icons.location_city_outlined),
                  ),
                ),
                const SizedBox(height: 14),
                TextField(
                  controller: addressController,
                  decoration: const InputDecoration(
                    labelText: 'Address',
                    hintText: 'e.g. 12 Anna Salai',
                    prefixIcon: Icon(Icons.home_outlined),
                  ),
                ),
                const SizedBox(height: 22),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: saving
                        ? null
                        : () async {
                            setSheetState(() => saving = true);
                            try {
                              await controller.updateProfileDetails(
                                vehicleNumber: vehicleController.text.trim(),
                                licenseNumber: licenseController.text.trim(),
                                city: cityController.text.trim(),
                                address: addressController.text.trim(),
                              );
                              if (sheetContext.mounted) {
                                Navigator.of(sheetContext).pop();
                              }
                              if (context.mounted) {
                                showAppMessage(context, 'Vehicle details updated successfully!');
                              }
                            } catch (e) {
                              setSheetState(() => saving = false);
                              if (context.mounted) {
                                showAppMessage(context, 'Failed to save details: $e');
                              }
                            }
                          },
                    icon: saving
                        ? const SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                          )
                        : const Icon(Icons.check_circle_outline_rounded),
                    label: Text(saving ? 'Saving...' : 'Save Vehicle Details'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );

    vehicleController.dispose();
    licenseController.dispose();
    cityController.dispose();
    addressController.dispose();
  }
}

class _VehicleStat extends StatelessWidget {
  const _VehicleStat({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) => Column(
        children: [
          Text(
            label,
            textAlign: TextAlign.center,
            style: const TextStyle(color: AppColors.muted, fontSize: 10, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            textAlign: TextAlign.center,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12),
          ),
        ],
      );
}

class _Performance extends StatelessWidget {
  const _Performance({
    required this.icon,
    required this.value,
    required this.label,
    required this.color,
  });

  final IconData icon;
  final String value;
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: 64,
        child: Column(
          children: [
            IconBubble(icon: icon, color: color, size: 38),
            const SizedBox(height: 7),
            Text(
              value,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(color: color, fontWeight: FontWeight.w900, fontSize: 16),
            ),
            Text(
              label,
              textAlign: TextAlign.center,
              style: const TextStyle(color: AppColors.muted, fontSize: 9),
            ),
          ],
        ),
      );
}

class _PerformanceLine extends StatelessWidget {
  const _PerformanceLine();

  @override
  Widget build(BuildContext context) =>
      Container(width: 1, height: 70, color: AppColors.line);
}

class _MenuItem extends StatelessWidget {
  const _MenuItem({
    required this.icon,
    required this.color,
    required this.title,
    this.subtitle,
    required this.onTap,
  });

  final IconData icon;
  final Color color;
  final String title;
  final String? subtitle;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => ListTile(
        onTap: onTap,
        contentPadding: const EdgeInsets.symmetric(vertical: 3),
        leading: IconBubble(icon: icon, color: color, size: 42),
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
        subtitle: subtitle == null
            ? null
            : Text(
                subtitle!,
                style: const TextStyle(color: AppColors.muted, fontSize: 12),
              ),
        trailing: const Icon(Icons.chevron_right_rounded),
      );
}
