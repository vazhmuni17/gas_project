import 'package:flutter/material.dart';

import '../core/app_theme.dart';
import '../models/pickup.dart';

const pagePadding = EdgeInsets.fromLTRB(18, 12, 18, 24);

void showAppSnackBar(BuildContext context, String message,
    {IconData icon = Icons.check_circle_outline}) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(
      SnackBar(
        content: Row(
          children: [
            Icon(icon, color: Colors.white, size: 20),
            const SizedBox(width: 10),
            Expanded(child: Text(message)),
          ],
        ),
      ),
    );
}

class SoftCard extends StatelessWidget {
  const SoftCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.borderColor,
    this.color = Colors.white,
    this.onTap,
  });

  final Widget child;
  final EdgeInsets padding;
  final Color? borderColor;
  final Color color;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(19),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0B101828),
            blurRadius: 18,
            offset: Offset(0, 6),
          ),
        ],
      ),
      child: Material(
        color: color,
        clipBehavior: Clip.antiAlias,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(19),
          side: BorderSide(color: borderColor ?? AppColors.line),
        ),
        child: onTap != null
            ? InkWell(
                borderRadius: BorderRadius.circular(19),
                onTap: onTap,
                child: Padding(
                  padding: padding,
                  child: child,
                ),
              )
            : Padding(
                padding: padding,
                child: child,
              ),
      ),
    );
  }
}

class IconBubble extends StatelessWidget {
  const IconBubble(
    this.icon, {
    super.key,
    this.size = 44,
    this.color = AppColors.green,
    this.background = AppColors.greenSoft,
  });

  final IconData icon;
  final double size;
  final Color color;
  final Color background;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(color: background, shape: BoxShape.circle),
      alignment: Alignment.center,
      child: Icon(icon, color: color, size: size * .48),
    );
  }
}

class StatusPill extends StatelessWidget {
  const StatusPill({super.key, required this.status});

  final PickupStatus status;

  @override
  Widget build(BuildContext context) {
    final (background, foreground) = switch (status) {
      PickupStatus.upcoming =>
        (const Color(0xFFFFF7D6), const Color(0xFF8B6500)),
      PickupStatus.inProgress => (AppColors.greenSoft, AppColors.green),
      PickupStatus.completed =>
        (const Color(0xFFE7F6EC), const Color(0xFF11743A)),
      PickupStatus.cancelled =>
        (const Color(0xFFFFEDED), const Color(0xFFC93636)),
      PickupStatus.failed =>
        (const Color(0xFFFFF1E7), const Color(0xFFB54708)),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(9),
      ),
      child: Text(
        status.label,
        style: TextStyle(
          color: foreground,
          fontSize: 12,
          fontWeight: FontWeight.w800,
        ),
      ),
    );
  }
}

class SectionHeading extends StatelessWidget {
  const SectionHeading({
    super.key,
    required this.title,
    this.action,
    this.onAction,
  });

  final String title;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(title, style: Theme.of(context).textTheme.titleLarge),
        ),
        if (action != null)
          TextButton(
            onPressed: onAction,
            child: Text(action!, style: const TextStyle(color: AppColors.green)),
          ),
      ],
    );
  }
}

class SmallActionButton extends StatelessWidget {
  const SmallActionButton({
    super.key,
    required this.icon,
    required this.onPressed,
    this.tooltip,
  });

  final IconData icon;
  final VoidCallback onPressed;
  final String? tooltip;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 44,
      height: 44,
      child: IconButton.outlined(
        tooltip: tooltip,
        onPressed: onPressed,
        style: IconButton.styleFrom(
          side: const BorderSide(color: Color(0xFFBBD8C5)),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        ),
        icon: Icon(icon, color: AppColors.green, size: 21),
      ),
    );
  }
}

class PickupCard extends StatelessWidget {
  const PickupCard({
    super.key,
    required this.pickup,
    this.onTap,
    this.onCall,
    this.onNavigate,
    this.onStart,
    this.showId = true,
  });

  final Pickup pickup;
  final VoidCallback? onTap;
  final VoidCallback? onCall;
  final VoidCallback? onNavigate;
  final VoidCallback? onStart;
  final bool showId;

  @override
  Widget build(BuildContext context) {
    final active = pickup.status == PickupStatus.inProgress;
    return SoftCard(
      onTap: onTap,
      borderColor: active ? AppColors.green : AppColors.line,
      padding: const EdgeInsets.all(12),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 66,
            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 12),
            decoration: BoxDecoration(
              color: active ? AppColors.greenSoft : const Color(0xFFF3F5F4),
              borderRadius: BorderRadius.circular(13),
            ),
            child: Column(
              children: [
                Text(
                  pickup.time.replaceFirst(' ', '\n'),
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    color: AppColors.ink,
                    fontWeight: FontWeight.w800,
                    fontSize: 16,
                    height: 1.25,
                  ),
                ),
                if (showId) ...[
                  const SizedBox(height: 8),
                  Text(
                    '#${pickup.displayId}',
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: AppColors.green,
                      fontSize: 10,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    IconBubble(
                      pickup.isBusiness ? Icons.apartment_rounded : Icons.home_rounded,
                      size: 36,
                    ),
                    const SizedBox(width: 9),
                    Expanded(
                      child: Text(
                        pickup.customer,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 5),
                Text(
                  pickup.address,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 7,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    _MiniPill(icon: Icons.recycling_rounded, text: pickup.wasteType),
                    Text(
                      pickup.actualWeight ?? pickup.expectedWeight,
                      style: const TextStyle(
                        color: AppColors.green,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              StatusPill(status: pickup.status),
              const SizedBox(height: 8),
              if (active && onStart != null)
                SizedBox(
                  height: 40,
                  child: FilledButton(
                    onPressed: onStart,
                    style: FilledButton.styleFrom(
                      minimumSize: const Size(92, 40),
                      padding: const EdgeInsets.symmetric(horizontal: 11),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                    ),
                    child: const Text('Start Pickup',
                        style: TextStyle(fontSize: 12)),
                  ),
                )
              else if (onCall != null || onNavigate != null)
                Row(
                  children: [
                    if (onCall != null)
                      SmallActionButton(
                        icon: Icons.call_outlined,
                        onPressed: onCall!,
                        tooltip: 'Call customer',
                      ),
                    if (onCall != null && onNavigate != null)
                      const SizedBox(width: 7),
                    if (onNavigate != null)
                      SmallActionButton(
                        icon: Icons.navigation_rounded,
                        onPressed: onNavigate!,
                        tooltip: 'Navigate',
                      ),
                  ],
                ),
            ],
          ),
        ],
      ),
    );
  }
}

class _MiniPill extends StatelessWidget {
  const _MiniPill({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 6),
      decoration: BoxDecoration(
        color: AppColors.greenPale,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 15, color: AppColors.greenDark),
          const SizedBox(width: 5),
          Flexible(
            child: Text(
              text,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(fontSize: 12, color: AppColors.ink),
            ),
          ),
        ],
      ),
    );
  }
}

class EcoBanner extends StatelessWidget {
  const EcoBanner({
    super.key,
    required this.title,
    required this.subtitle,
    this.icon = Icons.local_shipping_rounded,
    this.action,
    this.onAction,
  });

  final String title;
  final String subtitle;
  final IconData icon;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFFF0FAF3), Color(0xFFE5F4E9)],
        ),
        borderRadius: BorderRadius.circular(19),
      ),
      child: Row(
        children: [
          Container(
            width: 80,
            height: 68,
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(.72),
              borderRadius: BorderRadius.circular(16),
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: Center(
                child: Image.asset(
                  'assets/images/plastic_logo.png',
                  width: 54,
                  height: 54,
                  fit: BoxFit.contain,
                  errorBuilder: (context, error, stackTrace) => Stack(
                    alignment: Alignment.center,
                    children: [
                      Icon(icon, size: 48, color: AppColors.green),
                      const Positioned(
                        right: 8,
                        top: 7,
                        child: Icon(Icons.recycling_rounded,
                            size: 19, color: AppColors.greenDark),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 4),
                Text(subtitle, style: Theme.of(context).textTheme.bodyMedium),
                if (action != null) ...[
                  const SizedBox(height: 8),
                  SizedBox(
                    height: 36,
                    child: FilledButton(
                      onPressed: onAction,
                      style: FilledButton.styleFrom(
                        minimumSize: const Size(40, 36),
                        padding: const EdgeInsets.symmetric(horizontal: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(9),
                        ),
                      ),
                      child: Text(action!, style: const TextStyle(fontSize: 12)),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class MetricTile extends StatelessWidget {
  const MetricTile({
    super.key,
    required this.icon,
    required this.value,
    required this.label,
    this.color = AppColors.green,
  });

  final IconData icon;
  final String value;
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        IconBubble(icon, size: 44, color: color),
        const SizedBox(height: 8),
        Text(
          value,
          style: const TextStyle(
            color: AppColors.ink,
            fontSize: 20,
            fontWeight: FontWeight.w800,
          ),
        ),
        const SizedBox(height: 3),
        Text(
          label,
          textAlign: TextAlign.center,
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 12),
        ),
      ],
    );
  }
}

class FlowProgress extends StatelessWidget {
  const FlowProgress({super.key, required this.activeStep});

  final int activeStep;

  static const labels = ['Waste Details', 'Weight & Quantity', 'Photos', 'Confirm'];

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: List.generate(labels.length, (index) {
        final step = index + 1;
        final active = step <= activeStep;
        return Expanded(
          child: Column(
            children: [
              Row(
                children: [
                  if (index > 0)
                    Expanded(
                      child: Container(
                        height: 2,
                        color: active ? AppColors.green : AppColors.line,
                      ),
                    ),
                  Container(
                    width: 30,
                    height: 30,
                    decoration: BoxDecoration(
                      color: active ? AppColors.green : Colors.white,
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: active ? AppColors.green : AppColors.line,
                      ),
                    ),
                    alignment: Alignment.center,
                    child: Text(
                      '$step',
                      style: TextStyle(
                        color: active ? Colors.white : AppColors.muted,
                        fontWeight: FontWeight.w800,
                        fontSize: 12,
                      ),
                    ),
                  ),
                  if (index < labels.length - 1)
                    Expanded(
                      child: Container(
                        height: 2,
                        color: step < activeStep ? AppColors.green : AppColors.line,
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 7),
              Text(
                labels[index],
                textAlign: TextAlign.center,
                maxLines: 2,
                style: TextStyle(
                  color: active ? AppColors.green : AppColors.muted,
                  fontSize: 10,
                  fontWeight: active ? FontWeight.w800 : FontWeight.w500,
                ),
              ),
            ],
          ),
        );
      }),
    );
  }
}

class PickupIdentityCard extends StatelessWidget {
  const PickupIdentityCard({super.key, required this.pickup});

  final Pickup pickup;

  @override
  Widget build(BuildContext context) {
    return SoftCard(
      child: Column(
        children: [
          Row(
            children: [
              const IconBubble(Icons.location_on_rounded),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Pickup ID', style: Theme.of(context).textTheme.bodyMedium),
                    Text(
                      '#${pickup.displayId}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: AppColors.green,
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ],
                ),
              ),
              StatusPill(status: PickupStatus.inProgress),
            ],
          ),
          const Divider(height: 28),
          Row(
            children: [
              const IconBubble(Icons.person_outline_rounded),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(pickup.customer,
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 3),
                    Text(pickup.address,
                        style: Theme.of(context).textTheme.bodyMedium),
                  ],
                ),
              ),
              TextButton.icon(
                onPressed: () => showAppSnackBar(context, 'Opening phone dialler…',
                    icon: Icons.call_outlined),
                icon: const Icon(Icons.call_outlined),
                label: const Text('Call'),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class EmptyState extends StatelessWidget {
  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.message,
  });

  final IconData icon;
  final String title;
  final String message;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 56, horizontal: 24),
      child: Column(
        children: [
          IconBubble(icon, size: 76),
          const SizedBox(height: 18),
          Text(title, style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 7),
          Text(message,
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.bodyMedium),
        ],
      ),
    );
  }
}
