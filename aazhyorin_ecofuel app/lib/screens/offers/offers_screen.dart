import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../app/routes.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../services/api_service.dart';
import '../../widgets/app_bar.dart';

class OffersScreen extends StatefulWidget {
  const OffersScreen({super.key});

  @override
  State<OffersScreen> createState() => _OffersScreenState();
}

class _OffersScreenState extends State<OffersScreen> {
  int _selectedCategoryIndex = 0;
  bool _isLoading = true;

  final List<String> _categories = [
    'All',
    'Refills',
    'Plastic Recycling',
    'New Connection',
    'Cashback Offers',
    'Flash Sales',
    'Coupons',
    'Seasonal',
  ];

  List<Map<String, dynamic>> _offersList = [];

  @override
  void initState() {
    super.initState();
    _fetchOffersFromApi();
  }

  dynamic _extractListFromData(dynamic responseData) {
    if (responseData == null) return [];
    if (responseData is String) {
      try {
        responseData = jsonDecode(responseData);
      } catch (_) {
        return [];
      }
    }
    if (responseData is Map) {
      final data = responseData['data'] ?? responseData['content'] ?? responseData['promotions'];
      if (data is List) return data;
      if (responseData['success'] == true && responseData['data'] != null) {
        return responseData['data'] is List ? responseData['data'] : [];
      }
    }
    if (responseData is List) return responseData;
    return [];
  }

  Future<void> _fetchOffersFromApi() async {
    if (!mounted) return;
    setState(() => _isLoading = true);

    final List<Map<String, dynamic>> loaded = [];

    try {
      final api = ApiService();

      // 1. Fetch /cms/promotions (Public Admin CMS Promotions)
      try {
        final response = await api.getPublicPromotions();
        final rawList = _extractListFromData(response.data);

        for (var item in rawList) {
          if (item is Map) {
            final couponCode = item['couponCode']?.toString() ?? item['code']?.toString() ?? 'ECODEAL';
            final discType = item['discountType']?.toString() ?? '';
            final discVal = item['discountValue'];
            final discValStr = discVal != null ? discVal.toString().replaceAll('.0', '').replaceAll(RegExp(r'\.0+$'), '') : '10';
            final titleStr = item['title']?.toString() ?? item['name']?.toString() ?? 'Special EcoFuel Offer';
            final descStr = item['description']?.toString() ?? 'Exclusive discount offer created by admin.';
            final validStr = item['endDate'] != null ? 'Valid till ${item['endDate']}' : 'Limited Period Offer';

            num parseNum(dynamic val) {
              if (val == null) return 0;
              if (val is num) return val;
              return num.tryParse(val.toString().replaceAll(RegExp(r'[^\d.]'), '')) ?? 0;
            }

            final parsedDiscVal = parseNum(discVal);
            final parsedMinOrder = parseNum(item['minOrderValue']);

            // Build discount display string
            String discountDisplay;
            if (discType.toLowerCase().contains('flat') || discType.toLowerCase().contains('fixed')) {
              discountDisplay = '₹$discValStr OFF';
            } else if (discType.toLowerCase().contains('percent') || discType.toLowerCase().contains('%')) {
              discountDisplay = '$discValStr% OFF';
            } else if (discType.toLowerCase().contains('buy')) {
              discountDisplay = discType;
            } else if (parsedDiscVal > 0) {
              discountDisplay = '$discValStr% OFF';
            } else {
              discountDisplay = 'SPECIAL DEAL';
            }

            loaded.add({
              'id': item['id']?.toString() ?? 'promo_${DateTime.now().millisecondsSinceEpoch}',
              'title': titleStr.toUpperCase(),
              'code': couponCode,
              'category': item['type']?.toString() ?? item['category']?.toString() ?? 'Refills',
              'discount': discountDisplay,
              'discountType': discType,
              'minOrder': parsedMinOrder.toString(),
              'description': descStr,
              'validTill': validStr,
              'terms': [
                item['termsAndConditions']?.toString() ?? 'Valid on eligible orders.',
                if (parsedMinOrder > 0)
                  'Min order value: ₹${parsedMinOrder.toString().replaceAll('.0', '')}',
              ],
              'color': const Color(0xFF2E7D32),
            });
          }
        }
      } catch (_) {}

      // 2. Fetch /offers (General Offers Endpoint)
      try {
        final response = await api.getOffers();
        final rawList = _extractListFromData(response.data);

        for (var item in rawList) {
          if (item is Map) {
            final couponCode = item['code'] ?? item['couponCode'] ?? 'ECOFUEL';
            final titleStr = item['title'] ?? item['name'] ?? 'EcoFuel Special Discount';

            // Avoid duplicate IDs
            final idStr = item['id']?.toString() ?? 'off_${loaded.length}';
            if (!loaded.any((existing) => existing['id'] == idStr)) {
              loaded.add({
                'id': idStr,
                'title': titleStr.toString().toUpperCase(),
                'code': couponCode,
                'category': item['category'] ?? item['type'] ?? 'Refills',
                'discount': item['discount']?.toString() ?? item['discountValue']?.toString() ?? 'SPECIAL DEAL',
                'description': item['description']?.toString() ?? 'Special discount offer.',
                'validTill': item['validity']?.toString() ?? item['endDate']?.toString() ?? 'Limited Time',
                'terms': ['Valid on all eligible orders.', 'Terms & conditions apply.'],
                'color': AppColors.primary,
              });
            }
          }
        }
      } catch (_) {}

      if (mounted) {
        setState(() {
          _offersList = loaded;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _offersList = [];
        });
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final selectedCat = _categories[_selectedCategoryIndex];

    final filteredOffers = _selectedCategoryIndex == 0
        ? _offersList
        : _offersList.where((o) {
            final cat = (o['category'] ?? '').toString().toLowerCase().trim();
            final target = selectedCat.toLowerCase().trim();
            return cat == target ||
                cat.contains(target) ||
                target.contains(cat) ||
                cat.replaceAll(' ', '').contains(target.replaceAll(' ', ''));
          }).toList();

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: CustomAppBar(
        title: 'Offers & Coupons',
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _fetchOffersFromApi,
            tooltip: 'Sync Admin Offers',
          ),
        ],
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 800),
          child: Column(
            children: [
              // Hero Banner
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                decoration: BoxDecoration(
                  gradient: AppColors.bannerGradient,
                ),
                child: Row(
                  children: [
                    const Icon(Icons.local_offer, color: AppColors.white, size: 36),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Exclusive EcoFuel Deals',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                              color: AppColors.white,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Save on refills, new connections & recycling',
                            style: TextStyle(
                              fontSize: 12,
                              color: AppColors.white.withValues(alpha: 0.85),
                            ),
                          ),
                        ],
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.refresh, color: AppColors.white, size: 20),
                      onPressed: _fetchOffersFromApi,
                      tooltip: 'Sync Admin Offers',
                    ),
                  ],
                ),
              ),

              // Category Filter Chips
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                child: Row(
                  children: List.generate(_categories.length, (index) {
                    final isSelected = _selectedCategoryIndex == index;
                    return Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: GestureDetector(
                        onTap: () {
                          setState(() => _selectedCategoryIndex = index);
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                          decoration: BoxDecoration(
                            color: isSelected ? AppColors.primary : AppColors.white,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                              color: isSelected ? AppColors.primary : AppColors.divider,
                            ),
                          ),
                          child: Text(
                            _categories[index],
                            style: TextStyle(
                              color: isSelected ? AppColors.white : AppColors.textPrimary,
                              fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                              fontSize: 12,
                            ),
                          ),
                        ),
                      ),
                    );
                  }),
                ),
              ),

              // Offer Cards List
              Expanded(
                child: _isLoading
                    ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
                    : filteredOffers.isEmpty
                        ? Center(
                            child: Padding(
                              padding: const EdgeInsets.all(24),
                              child: Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  const Icon(Icons.local_offer_outlined, size: 56, color: Colors.grey),
                                  const SizedBox(height: 16),
                                  Text(
                                    _offersList.isEmpty
                                        ? 'No offers active at the moment.'
                                        : 'No offers under "${_categories[_selectedCategoryIndex]}"',
                                    textAlign: TextAlign.center,
                                    style: const TextStyle(
                                      fontSize: 15,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.textPrimary,
                                    ),
                                  ),
                                  const SizedBox(height: 8),
                                  const Text(
                                    'Admin offers from the backend database will appear here.',
                                    textAlign: TextAlign.center,
                                    style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
                                  ),
                                  const SizedBox(height: 16),
                                  ElevatedButton.icon(
                                    onPressed: () => setState(() => _selectedCategoryIndex = 0),
                                    icon: const Icon(Icons.apps, size: 16),
                                    label: const Text('SHOW ALL OFFERS'),
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: AppColors.primary,
                                      foregroundColor: AppColors.white,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          )
                        : RefreshIndicator(
                            color: AppColors.primary,
                            onRefresh: _fetchOffersFromApi,
                            child: ListView.builder(
                              padding: const EdgeInsets.symmetric(horizontal: AppSizes.screenPadding),
                              itemCount: filteredOffers.length,
                              itemBuilder: (context, index) {
                                return _buildOfferCard(filteredOffers[index]);
                              },
                            ),
                          ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildOfferCard(Map<String, dynamic> offer) {
    final Color badgeColor = (offer['color'] is Color) ? offer['color'] as Color : AppColors.primary;
    final String codeStr = offer['code']?.toString() ?? 'ECODEAL';

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.divider),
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
          // Header Accent Strip
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: BoxDecoration(
              color: badgeColor.withValues(alpha: 0.1),
              borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: badgeColor,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    offer['discount']?.toString() ?? 'SPECIAL DEAL',
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      color: AppColors.white,
                    ),
                  ),
                ),
                Text(
                  offer['validTill']?.toString() ?? 'Limited Period',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: badgeColor,
                  ),
                ),
              ],
            ),
          ),

          // Body
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  offer['title']?.toString() ?? 'SPECIAL DISCOUNT',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  offer['description']?.toString() ?? '',
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.textSecondary,
                    height: 1.4,
                  ),
                ),
                const SizedBox(height: 16),

                // Code Copy Box
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  decoration: BoxDecoration(
                    color: Colors.grey.shade50,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: AppColors.divider, style: BorderStyle.solid),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          Text(
                            'CODE: ',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                              color: Colors.grey.shade600,
                            ),
                          ),
                          Text(
                            codeStr,
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 1,
                              color: AppColors.primaryDark,
                            ),
                          ),
                        ],
                      ),
                      InkWell(
                        onTap: () {
                          Clipboard.setData(ClipboardData(text: codeStr));
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('Coupon code "$codeStr" copied to clipboard!'),
                              backgroundColor: AppColors.primary,
                              duration: const Duration(seconds: 2),
                            ),
                          );
                        },
                        borderRadius: BorderRadius.circular(6),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                          decoration: BoxDecoration(
                            color: AppColors.primary,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(Icons.copy, size: 14, color: AppColors.white),
                              SizedBox(width: 4),
                              Text(
                                'COPY',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w800,
                                  color: AppColors.white,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 14),

                // Terms Bullet List
                if (offer['terms'] is List)
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: (offer['terms'] as List).map<Widget>((term) {
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 4),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('• ', style: TextStyle(fontSize: 12, color: AppColors.textSecondary, fontWeight: FontWeight.bold)),
                            Expanded(
                              child: Text(
                                term.toString(),
                                style: const TextStyle(fontSize: 11, color: AppColors.textSecondary),
                              ),
                            ),
                          ],
                        ),
                      );
                    }).toList(),
                  ),

                const SizedBox(height: 16),

                // Apply / Book Now Button
                SizedBox(
                  width: double.infinity,
                  height: 44,
                  child: ElevatedButton.icon(
                    onPressed: () {
                      Clipboard.setData(ClipboardData(text: codeStr));
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text('Coupon "$codeStr" applied! Redirecting to cylinder booking...'),
                          backgroundColor: AppColors.primary,
                        ),
                      );
                      Navigator.pushNamed(context, AppRoutes.cylinderList);
                    },
                    icon: const Icon(Icons.local_offer, size: 16),
                    label: const Text('APPLY OFFER & BOOK CYLINDER'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primaryDark,
                      foregroundColor: AppColors.white,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                    ),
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
