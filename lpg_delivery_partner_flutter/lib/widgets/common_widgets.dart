import 'package:flutter/material.dart';

import '../core/app_theme.dart';
import '../models/delivery_order.dart';

class AppCard extends StatelessWidget {
  const AppCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(18),
    this.color = Colors.white,
    this.onTap,
  });

  final Widget child;
  final EdgeInsets padding;
  final Color color;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: color,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: const BorderSide(color: AppColors.line),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(20),
        child: Padding(padding: padding, child: child),
      ),
    );
  }
}

class PagePadding extends StatelessWidget {
  const PagePadding({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
        child: child,
      );
}

class SectionHeader extends StatelessWidget {
  const SectionHeader({
    super.key,
    required this.title,
    this.action,
    this.onAction,
  });

  final String title;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) => Row(
        children: [
          Expanded(child: Text(title, style: Theme.of(context).textTheme.titleLarge)),
          if (action != null)
            TextButton(
              onPressed: onAction,
              child: Text(action!, style: const TextStyle(color: AppColors.red)),
            ),
        ],
      );
}

class StatusPill extends StatelessWidget {
  const StatusPill({super.key, required this.status, this.compact = true});

  final DeliveryStatus status;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final (color, background, icon) = switch (status) {
      DeliveryStatus.completed || DeliveryStatus.customerVerified || DeliveryStatus.cylinderVerified =>
        (AppColors.green, AppColors.softGreen, Icons.check_circle_outline_rounded),
      DeliveryStatus.outForDelivery =>
        (AppColors.blue, AppColors.softBlue, Icons.delivery_dining_rounded),
      DeliveryStatus.confirmed || DeliveryStatus.upcoming || DeliveryStatus.assigned =>
        (AppColors.orange, AppColors.softOrange, Icons.schedule_rounded),
      DeliveryStatus.reached =>
        (AppColors.purple, const Color(0xFFF4EDFF), Icons.location_on_outlined),
      DeliveryStatus.cancelled =>
        (AppColors.red, AppColors.softRed, Icons.cancel_outlined),
    };

    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: compact ? 10 : 14,
        vertical: compact ? 6 : 9,
      ),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 16, color: color),
          const SizedBox(width: 5),
          Text(
            status.label,
            style: TextStyle(
              color: color,
              fontSize: compact ? 12 : 14,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }
}

class IconBubble extends StatelessWidget {
  const IconBubble({
    super.key,
    required this.icon,
    required this.color,
    this.size = 44,
  });

  final IconData icon;
  final Color color;
  final double size;

  @override
  Widget build(BuildContext context) => Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.10),
          borderRadius: BorderRadius.circular(14),
        ),
        child: Icon(icon, color: color, size: size * .48),
      );
}

class InfoRow extends StatelessWidget {
  const InfoRow({
    super.key,
    required this.icon,
    required this.title,
    this.trailing,
    this.color = AppColors.red,
    this.subtitle,
  });

  final IconData icon;
  final String title;
  final String? subtitle;
  final Widget? trailing;
  final Color color;

  @override
  Widget build(BuildContext context) => Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 22, color: color),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.w600)),
                if (subtitle != null) ...[
                  const SizedBox(height: 3),
                  Text(subtitle!, style: const TextStyle(color: AppColors.muted)),
                ],
              ],
            ),
          ),
          if (trailing != null) trailing!,
        ],
      );
}

class MoneyText extends StatelessWidget {
  const MoneyText(this.amount, {super.key, this.color = AppColors.ink, this.size = 18});

  final int amount;
  final Color color;
  final double size;

  @override
  Widget build(BuildContext context) => Text(
        '₹${_format(amount)}',
        style: TextStyle(fontSize: size, fontWeight: FontWeight.w800, color: color),
      );

  static String _format(int value) {
    final text = value.toString();
    if (text.length <= 3) return text;
    return '${text.substring(0, text.length - 3)},${text.substring(text.length - 3)}';
  }
}

class CylinderTile extends StatelessWidget {
  const CylinderTile({super.key, this.size = 76, this.tint});

  final double size;
  final Color? tint;

  @override
  Widget build(BuildContext context) => Container(
        width: size,
        height: size,
        padding: EdgeInsets.all(size * .06),
        decoration: BoxDecoration(
          color: tint ?? AppColors.softRed,
          borderRadius: BorderRadius.circular(size * .24),
        ),
        child: Image.asset('assets/images/cylinder.png', fit: BoxFit.contain),
      );
}

class OrderCard extends StatelessWidget {
  const OrderCard({super.key, required this.order, required this.onTap});

  final DeliveryOrder order;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      onTap: onTap,
      padding: const EdgeInsets.all(15),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Column(
            children: [
              const CylinderTile(size: 72),
              const SizedBox(height: 6),
              Text(
                order.cylinderWeight.isEmpty ? 'Size not set' : order.cylinderWeight,
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ],
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        'Order #${order.id}',
                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
                      ),
                    ),
                    StatusPill(status: order.status),
                  ],
                ),
                const SizedBox(height: 7),
                Row(
                  children: [
                    const Icon(Icons.location_on, color: AppColors.red, size: 18),
                    const SizedBox(width: 5),
                    Expanded(
                      child: Text(
                        order.customer.isEmpty ? 'Customer not provided' : order.customer,
                        style: const TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  order.address.isEmpty ? 'Address not provided' : order.address,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    const Icon(Icons.schedule, color: AppColors.blue, size: 17),
                    const SizedBox(width: 5),
                    Expanded(
                      child: Text(
                        order.time.isEmpty ? 'Schedule not provided' : order.time,
                        style: const TextStyle(color: AppColors.blue, fontWeight: FontWeight.w700),
                      ),
                    ),
                    MoneyText(order.amount, size: 16),
                    const Icon(Icons.chevron_right_rounded, color: AppColors.muted),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class EmptyStateCard extends StatelessWidget {
  const EmptyStateCard({
    super.key,
    required this.icon,
    required this.title,
    required this.message,
    this.actionLabel,
    this.onAction,
  });

  final IconData icon;
  final String title;
  final String message;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) => AppCard(
        child: Column(
          children: [
            IconBubble(icon: icon, color: AppColors.red, size: 58),
            const SizedBox(height: 14),
            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900),
            ),
            const SizedBox(height: 6),
            Text(
              message,
              textAlign: TextAlign.center,
              style: const TextStyle(color: AppColors.muted),
            ),
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: 14),
              OutlinedButton(onPressed: onAction, child: Text(actionLabel!)),
            ],
          ],
        ),
      );
}

class ErrorBanner extends StatelessWidget {
  const ErrorBanner({
    super.key,
    required this.message,
    this.onRetry,
  });

  final String message;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.all(13),
        decoration: BoxDecoration(
          color: AppColors.softRed,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: AppColors.red.withValues(alpha: .25)),
        ),
        child: Row(
          children: [
            const Icon(Icons.cloud_off_rounded, color: AppColors.red),
            const SizedBox(width: 10),
            Expanded(child: Text(message)),
            if (onRetry != null)
              IconButton(
                tooltip: 'Retry',
                onPressed: onRetry,
                icon: const Icon(Icons.refresh_rounded, color: AppColors.red),
              ),
          ],
        ),
      );
}

void showAppMessage(BuildContext context, String message) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(
      SnackBar(
        content: Text(message),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
}

class DriverAvatar extends StatelessWidget {
  const DriverAvatar({
    super.key,
    this.avatarUrl,
    required this.name,
    this.radius = 32,
    this.showBadge = false,
    this.badgeIcon = Icons.camera_alt_rounded,
    this.onTap,
  });

  final String? avatarUrl;
  final String name;
  final double radius;
  final bool showBadge;
  final IconData badgeIcon;
  final VoidCallback? onTap;

  String _getInitials(String rawName) {
    final trimmed = rawName.trim();
    if (trimmed.isEmpty) return 'DP';
    final parts = trimmed.split(RegExp(r'\s+'));
    if (parts.length >= 2) {
      final first = parts[0].isNotEmpty ? parts[0][0] : '';
      final second = parts[1].isNotEmpty ? parts[1][0] : '';
      return '$first$second'.toUpperCase();
    }
    return trimmed.substring(0, trimmed.length >= 2 ? 2 : 1).toUpperCase();
  }

  @override
  Widget build(BuildContext context) {
    final hasValidUrl = avatarUrl != null && avatarUrl!.trim().isNotEmpty;
    final initials = _getInitials(name);

    Widget avatarContent;
    if (hasValidUrl) {
      avatarContent = CircleAvatar(
        radius: radius,
        backgroundColor: AppColors.softRed,
        backgroundImage: NetworkImage(avatarUrl!.trim()),
        onBackgroundImageError: (_, __) {},
      );
    } else {
      avatarContent = Container(
        width: radius * 2,
        height: radius * 2,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          gradient: const LinearGradient(
            colors: [Color(0xFFE11D2E), Color(0xFF9E0B16)],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          border: Border.all(color: Colors.white, width: 2),
          boxShadow: const [
            BoxShadow(
              color: Color(0x25000000),
              blurRadius: 8,
              offset: Offset(0, 3),
            ),
          ],
        ),
        alignment: Alignment.center,
        child: Text(
          initials,
          style: TextStyle(
            color: Colors.white,
            fontSize: radius * 0.72,
            fontWeight: FontWeight.w900,
            letterSpacing: 0.5,
          ),
        ),
      );
    }

    return InkWell(
      onTap: onTap,
      customBorder: const CircleBorder(),
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          avatarContent,
          if (showBadge)
            Positioned(
              right: -2,
              bottom: -2,
              child: Container(
                padding: const EdgeInsets.all(5),
                decoration: BoxDecoration(
                  color: Colors.white,
                  shape: BoxShape.circle,
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x2B000000),
                      blurRadius: 5,
                      offset: Offset(0, 2),
                    ),
                  ],
                  border: Border.all(color: const Color(0xFFF0F0F0), width: 1.5),
                ),
                child: Icon(badgeIcon, size: radius * 0.42, color: AppColors.red),
              ),
            ),
        ],
      ),
    );
  }
}

