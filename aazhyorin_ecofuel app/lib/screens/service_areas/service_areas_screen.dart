import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../services/api_service.dart';
import '../../widgets/app_bar.dart';

class ServiceLocation {
  final String city;
  final String state;
  final String status; // Active | Coming Soon
  final int hubs;
  final List<String> pincodes;
  final List<String> services;

  ServiceLocation({
    required this.city,
    required this.state,
    required this.status,
    required this.hubs,
    required this.pincodes,
    required this.services,
  });
}

class ServiceAreasScreen extends StatefulWidget {
  const ServiceAreasScreen({super.key});

  @override
  State<ServiceAreasScreen> createState() => _ServiceAreasScreenState();
}

class _ServiceAreasScreenState extends State<ServiceAreasScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _selectedState = 'All';
  bool _isLoading = true;
  List<ServiceLocation> _locations = [];

  @override
  void initState() {
    super.initState();
    _loadServiceAreas();
  }

  Future<void> _loadServiceAreas() async {
    setState(() => _isLoading = true);
    try {
      final api = ApiService();
      final response = await api.getServiceAreas();
      final rawData = response.data;
      List<dynamic> apiList = [];

      if (rawData is List) {
        apiList = rawData;
      } else if (rawData is Map && rawData['data'] is List) {
        apiList = rawData['data'];
      }

      final parsed = apiList.map((item) {
        final map = Map<String, dynamic>.from(item as Map);
        final rawName = map['name']?.toString() ?? map['city']?.toString() ?? 'Service Area';
        final cityName = rawName.isNotEmpty ? rawName[0].toUpperCase() + rawName.substring(1) : 'Area';
        final stateName = map['state']?.toString() ?? 'Tamil Nadu';
        final statusVal = (map['status']?.toString().toLowerCase() == 'active')
            ? 'Active'
            : 'Coming Soon';
        final hubsVal = (map['hubs'] is num) ? (map['hubs'] as num).toInt() : (statusVal == 'Active' ? 3 : 0);

        List<String> pins = [];
        final pinsRaw = map['pincodesCovered'] ?? map['pincode'];
        if (pinsRaw != null) {
          pins = pinsRaw.toString().split(',').map((s) => s.trim()).where((s) => s.isNotEmpty).toList();
        }

        return ServiceLocation(
          city: cityName,
          state: stateName,
          status: statusVal,
          hubs: hubsVal,
          pincodes: pins,
          services: ['EcoFuel Delivery', 'Doorstep Plastic Waste Pickup'],
        );
      }).toList();

      if (mounted) {
        setState(() {
          _locations = parsed;
          _isLoading = false;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _locations = [];
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final query = _searchController.text.trim().toLowerCase();

    final availableStates = ['All', ..._locations.map((l) => l.state).toSet()];

    final filteredLocations = _locations.where((loc) {
      final matchesSearch = query.isEmpty ||
          loc.city.toLowerCase().contains(query) ||
          loc.state.toLowerCase().contains(query) ||
          loc.pincodes.any((pin) => pin.contains(query));
      final matchesState =
          _selectedState == 'All' || loc.state.toLowerCase() == _selectedState.toLowerCase();
      return matchesSearch && matchesState;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: CustomAppBar(
        title: 'Service Areas',
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadServiceAreas,
            tooltip: 'Refresh',
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : RefreshIndicator(
              color: AppColors.primary,
              onRefresh: _loadServiceAreas,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                child: Column(
                  children: [
                    // Search Header (Matching Photo 2)
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(20),
                      decoration: const BoxDecoration(
                        color: AppColors.primaryDark,
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'CHECK COVERAGE IN YOUR CITY',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w800,
                              color: AppColors.accent,
                              letterSpacing: 1,
                            ),
                          ),
                          const SizedBox(height: 12),
                          TextField(
                            controller: _searchController,
                            onChanged: (_) => setState(() {}),
                            style: const TextStyle(fontSize: 13, color: AppColors.textPrimary),
                            decoration: InputDecoration(
                              hintText: 'Enter City, State or 6-digit PIN Code...',
                              prefixIcon: const Icon(Icons.search, color: AppColors.primary),
                              fillColor: AppColors.white,
                              filled: true,
                              contentPadding: const EdgeInsets.symmetric(vertical: 12),
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(12),
                                borderSide: BorderSide.none,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),

                    // State Filter Chips
                    Container(
                      color: AppColors.white,
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      child: SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        padding: const EdgeInsets.symmetric(
                            horizontal: AppSizes.screenPadding),
                        child: Row(
                          children: availableStates.map((st) {
                            final isSelected = _selectedState == st;
                            return GestureDetector(
                              onTap: () => setState(() => _selectedState = st),
                              child: Container(
                                margin: const EdgeInsets.only(right: 8),
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 16, vertical: 8),
                                decoration: BoxDecoration(
                                  color: isSelected
                                      ? AppColors.primary
                                      : AppColors.background,
                                  borderRadius: BorderRadius.circular(20),
                                  border: Border.all(
                                    color: isSelected
                                        ? AppColors.primary
                                        : AppColors.divider,
                                  ),
                                ),
                                child: Text(
                                  st,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: isSelected
                                        ? FontWeight.w700
                                        : FontWeight.w500,
                                    color: isSelected
                                        ? Colors.white
                                        : AppColors.textPrimary,
                                  ),
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Service Area Cards (Matching Photo 2)
                    filteredLocations.isEmpty
                        ? Padding(
                            padding: const EdgeInsets.all(32),
                            child: Column(
                              children: [
                                const Icon(Icons.location_off_outlined,
                                    size: 48, color: Colors.grey),
                                const SizedBox(height: 12),
                                const Text('No service areas match your search.',
                                    style: TextStyle(
                                        fontSize: 14,
                                        fontWeight: FontWeight.w700)),
                                const SizedBox(height: 4),
                                Text('Try searching by PIN code e.g. 641001',
                                    style: TextStyle(
                                        fontSize: 12,
                                        color: Colors.grey.shade600)),
                              ],
                            ),
                          )
                        : ListView.builder(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            padding: const EdgeInsets.symmetric(
                                horizontal: AppSizes.screenPadding),
                            itemCount: filteredLocations.length,
                            itemBuilder: (ctx, i) =>
                                _buildLocationCard(filteredLocations[i]),
                          ),
                    const SizedBox(height: 24),
                  ],
                ),
              ),
            ),
    );
  }

  Widget _buildLocationCard(ServiceLocation loc) {
    final isActive = loc.status == 'Active';

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.divider),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.03),
            blurRadius: 8,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // City Header
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  const Icon(Icons.location_on, color: AppColors.primary, size: 22),
                  const SizedBox(width: 8),
                  Text(
                    '${loc.city}, ',
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: AppColors.primaryDark,
                    ),
                  ),
                  Text(
                    loc.state,
                    style: const TextStyle(
                      fontSize: 14,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: isActive ? AppColors.primarySurface : Colors.orange.shade50,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: isActive ? AppColors.primary : Colors.orange,
                  ),
                ),
                child: Text(
                  loc.status,
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    color: isActive ? AppColors.primary : Colors.orange.shade800,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),

          // Hubs info
          Row(
            children: [
              const Icon(Icons.hub_outlined, size: 14, color: AppColors.textSecondary),
              const SizedBox(width: 6),
              Text(
                '${loc.hubs} Fulfillment Hubs Active',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Covered PIN codes grid (Matching Photo 2 style)
          const Text(
            'Covered PIN Codes:',
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: loc.pincodes.map((pin) {
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.background,
                  borderRadius: BorderRadius.circular(6),
                  border: Border.all(color: AppColors.divider),
                ),
                child: Text(
                  pin,
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: AppColors.primaryDark,
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 14),
          const Divider(height: 1),
          const SizedBox(height: 12),

          // Services Available
          const Text(
            'Services Available:',
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 6),
          Column(
            children: loc.services.map((srv) {
              return Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Row(
                  children: [
                    const Icon(Icons.check_circle,
                        color: AppColors.primary, size: 14),
                    const SizedBox(width: 6),
                    Text(
                      srv,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}
