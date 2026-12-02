import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../../app/routes.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../providers/auth_provider.dart';
import '../../services/api_service.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/empty_state.dart';
import '../../widgets/status_badge.dart';

class ComplaintsScreen extends StatefulWidget {
  const ComplaintsScreen({super.key});

  @override
  State<ComplaintsScreen> createState() => _ComplaintsScreenState();
}

class _ComplaintsScreenState extends State<ComplaintsScreen> {
  bool _isLoading = true;
  List<Map<String, dynamic>> _complaints = [];

  @override
  void initState() {
    super.initState();
    _fetchComplaints();
  }

  Future<void> _fetchComplaints() async {
    if (!mounted) return;
    setState(() {
      _isLoading = true;
    });

    final user = context.read<AuthProvider>().user;
    final customerId = user?.consumerId ?? user?.id ?? '';

    try {
      final api = ApiService();
      final resp = await api.getComplaints(customerId: customerId);
      final rawData = resp.data is Map ? resp.data['data'] : resp.data;

      if (rawData is List) {
        _complaints = rawData.map((item) {
          final map = Map<String, dynamic>.from(item as Map);
          final rawNum = map['ticketNumber']?.toString() ?? map['ticketId']?.toString() ?? map['id']?.toString() ?? 'TKT-001';
          String displayTicketId = rawNum;
          if (rawNum.length > 18 && rawNum.contains('-')) {
            displayTicketId = 'TKT-${rawNum.split('-').first.toUpperCase()}';
          } else if (!displayTicketId.startsWith('TKT-') && !displayTicketId.startsWith('#')) {
            displayTicketId = '#$displayTicketId';
          }

          DateTime dateVal = DateTime.now();
          final dateStr = (map['createdAt'] ?? map['date'] ?? map['updatedAt'])?.toString();
          if (dateStr != null && dateStr.isNotEmpty) {
            try {
              dateVal = DateTime.parse(dateStr);
            } catch (_) {}
          }

          return {
            'ticketId': displayTicketId,
            'title': map['subject']?.toString() ?? map['title']?.toString() ?? 'Support Request',
            'details': map['description']?.toString() ?? map['details']?.toString() ?? '',
            'status': map['status']?.toString() ?? 'OPEN',
            'date': DateFormat('dd MMM yyyy').format(dateVal),
          };
        }).toList();
      } else {
        _complaints = [];
      }
    } catch (e) {
      _complaints = [];
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: CustomAppBar(
        title: 'Complaints & Support',
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _fetchComplaints,
            tooltip: 'Refresh',
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          final result = await Navigator.pushNamed(context, AppRoutes.createComplaint);
          if (result == true) {
            _fetchComplaints();
          }
        },
        backgroundColor: AppColors.primary,
        icon: const Icon(Icons.add, color: AppColors.white),
        label: const Text('New Complaint', style: TextStyle(color: AppColors.white, fontWeight: FontWeight.w700)),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : RefreshIndicator(
              color: AppColors.primary,
              onRefresh: _fetchComplaints,
              child: _complaints.isEmpty
                  ? const EmptyStateWidget(
                      icon: Icons.support_agent,
                      title: 'No Complaints Found',
                      subtitle: 'You have not submitted any complaints yet. Tap "New Complaint" below to raise a ticket.',
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(AppSizes.screenPadding),
                      itemCount: _complaints.length,
                      itemBuilder: (context, index) {
                        final item = _complaints[index];
                        return _buildComplaintItem(
                          item['title'],
                          item['ticketId'],
                          item['details'],
                          item['status'],
                          item['date'],
                        );
                      },
                    ),
            ),
    );
  }

  Widget _buildComplaintItem(String title, String ticketId, String details, String status, String date) {
    return Container(
      margin: const EdgeInsets.only(bottom: AppSizes.md),
      padding: const EdgeInsets.all(AppSizes.lg),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(AppSizes.radiusMd),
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
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  ticketId,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.textSecondary,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              StatusBadge(status: status),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            title,
            style: const TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w800,
              color: AppColors.textPrimary,
            ),
          ),
          if (details.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              details,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 13,
                color: AppColors.textSecondary,
              ),
            ),
          ],
          const SizedBox(height: 8),
          Text(
            date,
            style: const TextStyle(fontSize: 11, color: AppColors.textHint, fontWeight: FontWeight.w600),
          ),
        ],
      ),
    );
  }
}
