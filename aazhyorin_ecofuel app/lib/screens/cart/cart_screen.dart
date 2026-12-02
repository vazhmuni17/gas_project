import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../app/routes.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../models/cylinder_model.dart';
import '../../providers/cylinder_provider.dart';
import '../../providers/booking_provider.dart';
import '../../providers/auth_provider.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/cylinder_card.dart';
import '../../widgets/booking_card.dart';

class CartScreen extends StatefulWidget {
  final int initialTabIndex;
  const CartScreen({super.key, this.initialTabIndex = 0});

  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(
      length: 2,
      vsync: this,
      initialIndex: widget.initialTabIndex,
    );

    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadData();
    });
  }

  void _loadData() {
    final auth = context.read<AuthProvider>();
    context.read<CylinderProvider>().init();
    context.read<BookingProvider>().init(customerId: auth.user?.id);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: CustomAppBar(
        title: 'EcoFuel Shop & Orders',
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppColors.primary,
          unselectedLabelColor: AppColors.textSecondary,
          indicatorColor: AppColors.primary,
          indicatorWeight: 3,
          labelStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
          tabs: const [
            Tab(
              icon: Icon(Icons.storefront_outlined, size: 20),
              text: 'Cylinder Catalog',
            ),
            Tab(
              icon: Icon(Icons.receipt_long_outlined, size: 20),
              text: 'Active Orders',
            ),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildShopTab(),
          _buildOrdersTab(),
        ],
      ),
    );
  }

  // ─── TAB 1: Live Cylinder Shop (Backend /cylinders) ──────────────────────
  Widget _buildShopTab() {
    return Consumer<CylinderProvider>(
      builder: (context, provider, _) {
        final cylinders = provider.cylinders;

        return RefreshIndicator(
          color: AppColors.primary,
          onRefresh: () async {
            await provider.fetchCylindersFromApi();
          },
          child: Column(
            children: [
              // Promo / Quick Refill Header
              Container(
                margin: const EdgeInsets.all(AppSizes.screenPadding),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [AppColors.primary, AppColors.primaryDark],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.primary.withOpacity(0.25),
                      blurRadius: 10,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.18),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.local_shipping, color: Colors.white, size: 26),
                    ),
                    const SizedBox(width: 14),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Express Doorstep Refill ⚡',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 15,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          SizedBox(height: 3),
                          Text(
                            'Delivered in 2-4 hours. Domestic & Commercial bio-CNG LPG cylinders.',
                            style: TextStyle(color: Colors.white70, fontSize: 11, height: 1.3),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),

              // Cylinders List
              Expanded(
                child: provider.isLoading && cylinders.isEmpty
                    ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
                    : ListView.builder(
                        padding: const EdgeInsets.symmetric(horizontal: AppSizes.screenPadding),
                        itemCount: cylinders.length,
                        itemBuilder: (context, index) {
                          final cylinder = cylinders[index];
                          return CylinderCard(
                            cylinder: cylinder,
                            onBookNow: () {
                              provider.selectCylinder(cylinder);
                              Navigator.pushNamed(
                                context,
                                AppRoutes.bookCylinder,
                                arguments: cylinder,
                              );
                            },
                          );
                        },
                      ),
              ),
            ],
          ),
        );
      },
    );
  }

  // ─── TAB 2: Live Active Orders (Backend /cylinder-bookings) ───────────────
  Widget _buildOrdersTab() {
    return Consumer<BookingProvider>(
      builder: (context, provider, _) {
        final bookings = provider.cylinderBookings;
        final auth = context.read<AuthProvider>();

        return RefreshIndicator(
          color: AppColors.primary,
          onRefresh: () async {
            await provider.fetchAllData(customerId: auth.user?.id);
          },
          child: provider.isLoading && bookings.isEmpty
              ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
              : bookings.isEmpty
                  ? _buildEmptyOrdersState()
                  : ListView.builder(
                      padding: const EdgeInsets.all(AppSizes.screenPadding),
                      itemCount: bookings.length,
                      itemBuilder: (context, index) {
                        final booking = bookings[index];
                        return BookingCard(booking: booking);
                      },
                    ),
        );
      },
    );
  }

  Widget _buildEmptyOrdersState() {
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
              child: const Icon(Icons.shopping_bag_outlined, size: 48, color: AppColors.primary),
            ),
            const SizedBox(height: 18),
            const Text(
              'No Refill Orders Yet',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w800,
                color: AppColors.primaryDark,
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Your ongoing and past cylinder refill bookings will appear here in real-time.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: () {
                _tabController.animateTo(0);
              },
              icon: const Icon(Icons.storefront, size: 18),
              label: const Text('Browse Cylinder Catalog'),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.white,
                minimumSize: const Size(0, 46),
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
