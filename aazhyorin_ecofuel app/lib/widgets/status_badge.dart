import 'package:flutter/material.dart';
import '../core/constants/app_colors.dart';

class StatusBadge extends StatelessWidget {
  final String status;

  const StatusBadge({super.key, required this.status});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: _backgroundColor,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: _borderColor, width: 1),
      ),
      child: Text(
        _displayText,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w700,
          color: _textColor,
        ),
      ),
    );
  }

  String get _displayText {
    final lower = status.toLowerCase();
    switch (lower) {
      case 'ongoing':
        return 'Ongoing';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      case 'scheduled':
        return 'Scheduled';
      case 'completed':
        return 'Completed';
      case 'pending':
        return 'Pending';
      case 'submitted':
        return 'Submitted';
      case 'under_review':
      case 'under review':
        return 'Under Review';
      case 'approved':
      case 'active':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      case 'open':
        return 'Open';
      case 'in_progress':
      case 'in progress':
        return 'In Progress';
      case 'resolved':
        return 'Resolved';
      default:
        if (status.isEmpty) return 'Pending';
        return status[0].toUpperCase() + status.substring(1).toLowerCase();
    }
  }

  Color get _textColor {
    final lower = status.toLowerCase();
    switch (lower) {
      case 'approved':
      case 'active':
      case 'delivered':
      case 'completed':
      case 'resolved':
        return const Color(0xFF2E7D32); // Forest green
      case 'ongoing':
      case 'pending':
      case 'submitted':
      case 'under_review':
      case 'under review':
      case 'in_progress':
      case 'in progress':
        return const Color(0xFFE65100); // Amber orange
      case 'cancelled':
      case 'rejected':
        return const Color(0xFFC62828); // Dark Red
      case 'scheduled':
      case 'open':
        return const Color(0xFF1565C0); // Deep Blue
      default:
        return AppColors.textSecondary;
    }
  }

  Color get _borderColor {
    final lower = status.toLowerCase();
    switch (lower) {
      case 'approved':
      case 'active':
      case 'delivered':
      case 'completed':
      case 'resolved':
        return const Color(0xFF81C784);
      case 'ongoing':
      case 'pending':
      case 'submitted':
      case 'under_review':
      case 'under review':
      case 'in_progress':
      case 'in progress':
        return const Color(0xFFFFB74D);
      case 'cancelled':
      case 'rejected':
        return const Color(0xFFE57373);
      case 'scheduled':
      case 'open':
        return const Color(0xFF64B5F6);
      default:
        return AppColors.divider;
    }
  }

  Color get _backgroundColor {
    final lower = status.toLowerCase();
    switch (lower) {
      case 'approved':
      case 'active':
      case 'delivered':
      case 'completed':
      case 'resolved':
        return const Color(0xFFE8F5E9);
      case 'ongoing':
      case 'pending':
      case 'submitted':
      case 'under_review':
      case 'under review':
      case 'in_progress':
      case 'in progress':
        return const Color(0xFFFFF3E0);
      case 'cancelled':
      case 'rejected':
        return const Color(0xFFFFEBEE);
      case 'scheduled':
      case 'open':
        return const Color(0xFFE3F2FD);
      default:
        return AppColors.divider;
    }
  }
}
