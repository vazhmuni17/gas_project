import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../providers/auth_provider.dart';
import '../../services/api_service.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/primary_button.dart';

class ReviewItem {
  final String id;
  final String name;
  final String location;
  final double rating;
  final String service;
  final String date;
  final String comment;
  final bool verified;
  final String status;

  ReviewItem({
    required this.id,
    required this.name,
    required this.location,
    required this.rating,
    required this.service,
    required this.date,
    required this.comment,
    this.verified = true,
    this.status = 'Approved',
  });
}

class ReviewsScreen extends StatefulWidget {
  const ReviewsScreen({super.key});

  @override
  State<ReviewsScreen> createState() => _ReviewsScreenState();
}

class _ReviewsScreenState extends State<ReviewsScreen> {
  String _selectedCategory = 'All';
  bool _isLoading = true;
  List<ReviewItem> _reviews = [];

  @override
  void initState() {
    super.initState();
    _loadReviews();
  }

  Future<void> _loadReviews() async {
    setState(() => _isLoading = true);
    try {
      final api = ApiService();
      final response = await api.getPublicReviews();
      final rawData = response.data;
      List<dynamic> apiList = [];

      if (rawData is List) {
        apiList = rawData;
      } else if (rawData is Map && rawData['data'] is List) {
        apiList = rawData['data'];
      }

      final parsed = apiList.map((item) {
        final map = Map<String, dynamic>.from(item as Map);
        final double ratingVal = (map['rating'] is num)
            ? (map['rating'] as num).toDouble()
            : 5.0;
        final createdStr = (map['createdAt'] ?? '').toString();
        String formattedDate = 'Recently';
        if (createdStr.length >= 10) {
          formattedDate = createdStr.substring(0, 10);
        }

        return ReviewItem(
          id: map['id']?.toString() ?? '',
          name: map['customerName']?.toString() ?? 'Customer',
          location: map['location']?.toString() ?? 'Tamil Nadu',
          rating: ratingVal,
          service: map['category']?.toString() ?? 'EcoFuel Service',
          date: formattedDate,
          comment: map['reviewText']?.toString() ?? '',
          verified: map['verified'] == true,
          status: map['status']?.toString() ?? 'Approved',
        );
      }).toList();

      if (mounted) {
        setState(() {
          _reviews = parsed;
          _isLoading = false;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _reviews = [];
          _isLoading = false;
        });
      }
    }
  }

  void _showWriteReviewModal() {
    final user = context.read<AuthProvider>().user;
    final nameController = TextEditingController(text: user?.name ?? '');
    final locationController = TextEditingController(text: 'Coimbatore');
    final commentController = TextEditingController();
    double selectedRating = 5.0;
    String selectedService = 'Cylinder Refill';

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) {
          return Container(
            padding: EdgeInsets.only(
              bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
              top: 24,
              left: 24,
              right: 24,
            ),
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
                  const Text(
                    'Share Your Feedback',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                      color: AppColors.primaryDark,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Help us improve our service by leaving an honest review.',
                    style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
                  ),
                  const SizedBox(height: 20),

                  // Rating selector
                  Center(
                    child: Column(
                      children: [
                        const Text(
                          'YOUR RATING',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w800,
                            color: AppColors.primary,
                            letterSpacing: 1,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: List.generate(5, (i) {
                            final starVal = i + 1;
                            return IconButton(
                              onPressed: () {
                                setModalState(() => selectedRating = starVal.toDouble());
                              },
                              icon: Icon(
                                starVal <= selectedRating ? Icons.star : Icons.star_border,
                                color: Colors.amber,
                                size: 32,
                              ),
                            );
                          }),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Name Field
                  TextField(
                    controller: nameController,
                    decoration: const InputDecoration(
                      labelText: 'Full Name *',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Location Field
                  TextField(
                    controller: locationController,
                    decoration: const InputDecoration(
                      labelText: 'Location / City *',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Service Category
                  DropdownButtonFormField<String>(
                    initialValue: selectedService,
                    decoration: const InputDecoration(
                      labelText: 'Service Used',
                      border: OutlineInputBorder(),
                    ),
                    items: const [
                      DropdownMenuItem(
                          value: 'Cylinder Refill',
                          child: Text('EcoFuel Cylinder Refill')),
                      DropdownMenuItem(
                          value: 'Plastic Pickup',
                          child: Text('Doorstep Plastic Waste Pickup')),
                      DropdownMenuItem(
                          value: 'Gas Connection',
                          child: Text('New Gas Connection')),
                    ],
                    onChanged: (val) {
                      if (val != null) setModalState(() => selectedService = val);
                    },
                  ),
                  const SizedBox(height: 12),

                  // Comment Field
                  TextField(
                    controller: commentController,
                    maxLines: 3,
                    decoration: const InputDecoration(
                      labelText: 'Your Review *',
                      hintText: 'Describe your experience with EcoFuel...',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 20),

                  PrimaryButton(
                    text: 'Submit Review',
                    onPressed: () async {
                      if (nameController.text.trim().isEmpty ||
                          commentController.text.trim().isEmpty) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Please fill out all required fields.'),
                            backgroundColor: Colors.red,
                          ),
                        );
                        return;
                      }

                      final messenger = ScaffoldMessenger.of(context);
                      final navigator = Navigator.of(ctx);

                      final newReview = ReviewItem(
                        id: DateTime.now().millisecondsSinceEpoch.toString(),
                        name: nameController.text.trim(),
                        location: locationController.text.trim(),
                        rating: selectedRating,
                        service: selectedService,
                        date: 'Today',
                        comment: commentController.text.trim(),
                        verified: true,
                      );

                      // Submit to API
                      try {
                        await ApiService().submitReview({
                          'customerName': nameController.text.trim(),
                          'reviewText': commentController.text.trim(),
                          'rating': selectedRating.toInt(),
                          'category': selectedService,
                          'status': 'Pending',
                          'verified': false,
                          'platform': 'App',
                        });
                      } catch (_) {}

                      setState(() {
                        _reviews.insert(0, newReview);
                      });

                      navigator.pop();
                      messenger.showSnackBar(
                        const SnackBar(
                          content: Text('Thank you! Your review has been submitted.'),
                          backgroundColor: AppColors.primary,
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filteredReviews = _selectedCategory == 'All'
        ? _reviews
        : _reviews.where((r) => r.service.contains(_selectedCategory)).toList();

    final totalReviews = _reviews.length;
    final avgRating = _reviews.isEmpty
        ? 4.9
        : (_reviews.fold(0.0, (sum, r) => sum + r.rating) / totalReviews);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: CustomAppBar(
        title: 'Customer Reviews',
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadReviews,
            tooltip: 'Refresh',
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _showWriteReviewModal,
        backgroundColor: AppColors.primary,
        icon: const Icon(Icons.edit_note, color: Colors.white),
        label: const Text('Write Review',
            style: TextStyle(fontWeight: FontWeight.w700, color: Colors.white)),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : RefreshIndicator(
              color: AppColors.primary,
              onRefresh: _loadReviews,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                child: Column(
                  children: [
                    // Header Rating Card (matching website UI in Photo 1)
                    Container(
                      margin: const EdgeInsets.all(AppSizes.screenPadding),
                      padding: const EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        color: AppColors.white,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: AppColors.divider),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.04),
                            blurRadius: 10,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Row(
                        children: [
                          // Average Score
                          Column(
                            children: [
                              Text(
                                avgRating.toStringAsFixed(1),
                                style: const TextStyle(
                                  fontSize: 44,
                                  fontWeight: FontWeight.w900,
                                  color: AppColors.primaryDark,
                                ),
                              ),
                              Row(
                                children: List.generate(
                                  5,
                                  (i) => const Icon(Icons.star,
                                      color: Colors.amber, size: 16),
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                '$totalReviews+ Reviews',
                                style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(width: 24),

                          // Star Breakdown Progress Bars
                          Expanded(
                            child: Column(
                              children: [5, 4, 3, 2, 1].map((stars) {
                                final count = _reviews
                                    .where((r) => r.rating.floor() == stars)
                                    .length;
                                final pct = totalReviews == 0
                                    ? 0.0
                                    : (count / totalReviews);
                                return Padding(
                                  padding: const EdgeInsets.symmetric(vertical: 2),
                                  child: Row(
                                    children: [
                                      Text(
                                        '$stars ★',
                                        style: const TextStyle(
                                            fontSize: 10,
                                            fontWeight: FontWeight.w700,
                                            color: AppColors.textSecondary),
                                      ),
                                      const SizedBox(width: 6),
                                      Expanded(
                                        child: ClipRRect(
                                          borderRadius: BorderRadius.circular(4),
                                          child: LinearProgressIndicator(
                                            value: pct,
                                            backgroundColor: Colors.grey.shade100,
                                            color: Colors.amber,
                                            minHeight: 6,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                );
                              }).toList(),
                            ),
                          ),
                        ],
                      ),
                    ),

                    // Filter Chips (All, Cylinder Refill, Plastic Pickup)
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      padding: const EdgeInsets.symmetric(
                          horizontal: AppSizes.screenPadding),
                      child: Row(
                        children: [
                          _buildFilterChip('All', _selectedCategory == 'All'),
                          _buildFilterChip(
                              'Cylinder Refill', _selectedCategory == 'Cylinder Refill'),
                          _buildFilterChip(
                              'Plastic Pickup', _selectedCategory == 'Plastic Pickup'),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Review Cards List
                    ListView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      padding: const EdgeInsets.symmetric(
                          horizontal: AppSizes.screenPadding),
                      itemCount: filteredReviews.length,
                      itemBuilder: (ctx, i) => _buildReviewCard(filteredReviews[i]),
                    ),
                    const SizedBox(height: 80),
                  ],
                ),
              ),
            ),
    );
  }

  Widget _buildFilterChip(String label, bool isSelected) {
    return GestureDetector(
      onTap: () => setState(() => _selectedCategory = label),
      child: Container(
        margin: const EdgeInsets.only(right: 8),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primary : AppColors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected ? AppColors.primary : AppColors.divider,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 12,
            fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
            color: isSelected ? Colors.white : AppColors.textPrimary,
          ),
        ),
      ),
    );
  }

  Widget _buildReviewCard(ReviewItem review) {
    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.divider),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.02),
            blurRadius: 6,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // User Avatar & Name Row
          Row(
            children: [
              CircleAvatar(
                backgroundColor: AppColors.primarySurface,
                child: Text(
                  review.name.isNotEmpty ? review.name[0].toUpperCase() : 'C',
                  style: const TextStyle(
                    fontWeight: FontWeight.w800,
                    color: AppColors.primary,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          review.name,
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w800,
                            color: AppColors.primaryDark,
                          ),
                        ),
                        if (review.verified) ...[
                          const SizedBox(width: 4),
                          const Icon(Icons.check_circle,
                              color: AppColors.primary, size: 14),
                        ],
                      ],
                    ),
                    Text(
                      '${review.location} • ${review.date}',
                      style: const TextStyle(
                          fontSize: 11, color: AppColors.textHint),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.primarySurface,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  review.service,
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                    color: AppColors.primary,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Rating Stars
          Row(
            children: List.generate(
              5,
              (i) => Icon(
                i < review.rating.floor() ? Icons.star : Icons.star_border,
                color: Colors.amber,
                size: 16,
              ),
            ),
          ),
          const SizedBox(height: 8),

          // Comment
          Text(
            review.comment,
            style: const TextStyle(
              fontSize: 13,
              height: 1.4,
              color: AppColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }
}
