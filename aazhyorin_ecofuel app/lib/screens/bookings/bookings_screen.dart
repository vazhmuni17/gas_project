import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../../app/routes.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../models/connection_application_model.dart';
import '../../providers/auth_provider.dart';
import '../../providers/booking_provider.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/booking_card.dart';
import '../../widgets/empty_state.dart';
import '../../widgets/pickup_card.dart';
import '../../widgets/status_badge.dart';
import '../../utils/receipt_helper.dart';

class BookingsScreen extends StatefulWidget {
  final bool embedded;
  const BookingsScreen({super.key, this.embedded = false});

  @override
  State<BookingsScreen> createState() => _BookingsScreenState();
}

class _BookingsScreenState extends State<BookingsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadData();
    });
  }

  void _loadData() {
    final user = context.read<AuthProvider>().user;
    final customerId = user?.consumerId ?? user?.id ?? '';
    context.read<BookingProvider>().fetchAllData(customerId: customerId);
  }

  void _showConnectionReceiptModal(BuildContext context, ConnectionApplicationModel app) {
    final dateFormat = DateFormat('dd MMM yyyy');
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Container(
        padding: const EdgeInsets.all(24),
        decoration: const BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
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
                const Text(
                  'GAS CONNECTION RECEIPT',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w900,
                    color: AppColors.primaryDark,
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close, size: 20),
                  onPressed: () => Navigator.pop(ctx),
                ),
              ],
            ),
            const Divider(),
            const SizedBox(height: 8),
            _buildReceiptRow('Application ID', app.id),
            _buildReceiptRow('Service Type', 'New Gas Connection'),
            _buildReceiptRow('Connection Type', app.connectionType),
            _buildReceiptRow('Applicant Name', app.applicantName),
            _buildReceiptRow('Application Date', dateFormat.format(app.applicationDate)),
            _buildReceiptRow('Status', app.status.toUpperCase()),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton.icon(
                onPressed: () async {
                  final fileName = 'Receipt-${app.id}.txt';
                  final text = '''
========================================
    AAZHYORIN CLEANTECH PVT. LTD.
       GAS CONNECTION RECEIPT
========================================
Application ID:    ${app.id}
Service:           New Gas Connection
Connection Type:   ${app.connectionType}
Applicant Name:    ${app.applicantName}
Date:              ${dateFormat.format(app.applicationDate)}
Status:            ${app.status.toUpperCase()}
========================================
Thank you for choosing Aazhyorin EcoFuel!
''';
                  Navigator.pop(ctx);
                  await ReceiptHelper.saveAndShareReceipt(
                    context: context,
                    fileName: fileName,
                    receiptContent: text,
                  );
                },
                icon: const Icon(Icons.download, size: 18),
                label: const Text('DOWNLOAD RECEIPT'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  foregroundColor: AppColors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildReceiptRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 13, color: AppColors.textSecondary)),
          Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final categories = ['Cylinder Refills', 'Plastic Pickups', 'Gas Connections'];
    final statusLabels = ['All', 'Ongoing', 'Completed', 'Cancelled'];

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: widget.embedded
          ? null
          : CustomAppBar(
              title: 'My Bookings',
              showBack: true,
              onBackPressed: () {
                if (Navigator.canPop(context)) {
                  Navigator.pop(context);
                } else {
                  Navigator.pushReplacementNamed(context, AppRoutes.home);
                }
              },
              actions: [
                IconButton(
                  icon: const Icon(Icons.refresh),
                  onPressed: _loadData,
                  tooltip: 'Refresh',
                ),
              ],
            ),
      body: Consumer<BookingProvider>(
        builder: (context, provider, _) {
          if (provider.isLoading) {
            return const Center(child: CircularProgressIndicator(color: AppColors.primary));
          }

          return RefreshIndicator(
            color: AppColors.primary,
            onRefresh: () async => _loadData(),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (widget.embedded) ...[
                  const SizedBox(height: 16),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: AppSizes.screenPadding),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'YOUR BOOKINGS',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w900,
                            color: AppColors.primaryDark,
                          ),
                        ),
                        IconButton(
                          icon: const Icon(Icons.refresh, color: AppColors.primary),
                          onPressed: _loadData,
                          tooltip: 'Refresh History',
                        ),
                      ],
                    ),
                  ),
                ],

                const SizedBox(height: 12),

                // Top Quick Action Buttons
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: AppSizes.screenPadding),
                  child: Row(
                    children: [
                      _buildTopActionBtn(
                        'NEW CYLINDER',
                        Icons.propane_tank_outlined,
                        AppColors.accent,
                        () => Navigator.pushNamed(context, AppRoutes.cylinderList),
                      ),
                      const SizedBox(width: 10),
                      _buildTopActionBtn(
                        'SCHEDULE PICKUP',
                        Icons.local_shipping_outlined,
                        AppColors.white,
                        () => Navigator.pushNamed(context, AppRoutes.plasticPickup),
                      ),
                      const SizedBox(width: 10),
                      _buildTopActionBtn(
                        'NEW CONNECTION',
                        Icons.add_circle_outline,
                        AppColors.white,
                        () => Navigator.pushNamed(context, AppRoutes.newConnection),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 16),

                // 1. Category Bar (Cylinder Refills | Plastic Pickups | Gas Connections)
                Container(
                  color: AppColors.white,
                  child: SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: AppSizes.screenPadding),
                    child: Row(
                      children: List.generate(categories.length, (idx) {
                        final isSelected = provider.selectedCategoryIndex == idx;
                        return GestureDetector(
                          onTap: () => provider.setCategoryIndex(idx),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                            decoration: BoxDecoration(
                              border: Border(
                                bottom: BorderSide(
                                  color: isSelected ? AppColors.primary : Colors.transparent,
                                  width: 2.5,
                                ),
                              ),
                            ),
                            child: Text(
                              categories[idx],
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
                                color: isSelected ? AppColors.primary : AppColors.textSecondary,
                              ),
                            ),
                          ),
                        );
                      }),
                    ),
                  ),
                ),

                // 2. Status Filter Pills (All | Ongoing | Completed | Cancelled)
                Padding(
                  padding: const EdgeInsets.fromLTRB(
                      AppSizes.screenPadding, 12, AppSizes.screenPadding, 8),
                  child: Row(
                    children: List.generate(statusLabels.length, (i) {
                      final isSelected = provider.selectedStatusIndex == i;
                      return Expanded(
                        child: GestureDetector(
                          onTap: () => provider.setStatusIndex(i),
                          child: Container(
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            margin: EdgeInsets.only(right: i < statusLabels.length - 1 ? 6 : 0),
                            decoration: BoxDecoration(
                              color: isSelected ? AppColors.primary : AppColors.white,
                              borderRadius: BorderRadius.circular(20),
                              border: Border.all(
                                color: isSelected ? AppColors.primary : AppColors.divider,
                              ),
                            ),
                            child: Text(
                              statusLabels[i],
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
                                color: isSelected ? AppColors.white : AppColors.textSecondary,
                              ),
                            ),
                          ),
                        ),
                      );
                    }),
                  ),
                ),

                // 3. History List Content per selected category
                Expanded(
                  child: _buildCategoryContent(provider),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildTopActionBtn(
      String label, IconData icon, Color bgColor, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        decoration: BoxDecoration(
          color: bgColor,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: AppColors.divider),
        ),
        child: Row(
          children: [
            Icon(icon, size: 16, color: AppColors.primaryDark),
            const SizedBox(width: 6),
            Text(
              label,
              style: const TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w800,
                color: AppColors.primaryDark,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCategoryContent(BookingProvider provider) {
    switch (provider.selectedCategoryIndex) {
      case 0:
        // Cylinder Refills History
        final list = provider.filteredCylinderBookings;
        return list.isEmpty
            ? const EmptyStateWidget(
                icon: Icons.propane_tank_outlined,
                title: 'No Cylinder Refill Bookings',
                subtitle: 'Your refill history from the database will appear here.',
              )
            : ListView.builder(
                padding: const EdgeInsets.all(AppSizes.screenPadding),
                itemCount: list.length,
                itemBuilder: (ctx, i) => BookingCard(booking: list[i]),
              );

      case 1:
        // Plastic Pickups History ("pp")
        final list = provider.filteredPlasticPickups;
        return list.isEmpty
            ? const EmptyStateWidget(
                icon: Icons.recycling,
                title: 'No Plastic Pickups Scheduled',
                subtitle: 'Your plastic waste collection history will appear here.',
              )
            : ListView.builder(
                padding: const EdgeInsets.all(AppSizes.screenPadding),
                itemCount: list.length,
                itemBuilder: (ctx, i) => PickupCard(order: list[i]),
              );

      default:
        // New Gas Connections History
        final list = provider.filteredConnections;
        return list.isEmpty
            ? const EmptyStateWidget(
                icon: Icons.assignment_outlined,
                title: 'No Gas Connection Applications',
                subtitle: 'Your new gas connection history will appear here.',
              )
            : ListView.builder(
                padding: const EdgeInsets.all(AppSizes.screenPadding),
                itemCount: list.length,
                itemBuilder: (ctx, i) => _buildConnectionCard(list[i]),
              );
    }
  }

  Widget _buildConnectionCard(ConnectionApplicationModel app) {
    final dateFormat = DateFormat('dd MMM yyyy');
    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(16),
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
          // Header: ID + Status + Payment Badge
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  app.id,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w800,
                    color: AppColors.textPrimary,
                  ),
                ),
              ),
              Row(
                children: [
                  StatusBadge(status: app.status),
                  const SizedBox(width: 6),
                  const StatusBadge(status: 'Pending'),
                ],
              ),
            ],
          ),
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 12),
            child: Divider(height: 1),
          ),
          _buildInfoRow('Connection Type', app.connectionType),
          _buildInfoRow('Applicant Name', app.applicantName),
          _buildInfoRow('Application Date', dateFormat.format(app.applicationDate)),
          if (app.consumerId != null) _buildInfoRow('Consumer ID', app.consumerId!),
          const SizedBox(height: 12),

          // Actions Bar (Report Issue | Receipt)
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                OutlinedButton.icon(
                  onPressed: () {
                    Navigator.pushNamed(
                      context,
                      AppRoutes.createComplaint,
                      arguments: {
                        'subject': 'Issue with Connection ${app.id}',
                        'details': 'Need assistance with gas connection application ID: ${app.id} (${app.connectionType}).',
                      },
                    );
                  },
                  icon: const Icon(Icons.report_problem_outlined, size: 14, color: Color(0xFFE53935)),
                  label: const Text('REPORT ISSUE', style: TextStyle(color: Color(0xFFE53935), fontSize: 11, fontWeight: FontWeight.w800)),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: Color(0xFFE53935)),
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    minimumSize: const Size(0, 32),
                  ),
                ),
                const SizedBox(width: 8),
                OutlinedButton.icon(
                  onPressed: () => _showConnectionReceiptModal(context, app),
                  icon: const Icon(Icons.receipt_long, size: 14, color: AppColors.primaryDark),
                  label: const Text('RECEIPT', style: TextStyle(color: AppColors.primaryDark, fontSize: 11, fontWeight: FontWeight.w800)),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: AppColors.primaryDark),
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    minimumSize: const Size(0, 32),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
          Expanded(
            child: Text(
              value,
              textAlign: TextAlign.right,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
