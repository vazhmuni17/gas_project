import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import '../core/app_routes.dart';
import '../core/app_theme.dart';

enum InAppNotificationType {
  info,
  success,
  warning,
  pickup,
}

class InAppNotificationBanner {
  static OverlayEntry? _activeEntry;

  static void show({
    required String title,
    required String message,
    InAppNotificationType type = InAppNotificationType.info,
    VoidCallback? onTap,
    Duration duration = const Duration(seconds: 4),
  }) {
    void tryInsert([int retriesLeft = 3]) {
      try {
        final navState = AppRoutes.navigatorKey.currentState;
        final overlay = navState?.overlay;
        if (overlay == null) {
          if (retriesLeft > 0) {
            Future.delayed(const Duration(milliseconds: 120), () {
              tryInsert(retriesLeft - 1);
            });
          }
          return;
        }

        try {
          _activeEntry?.remove();
        } catch (_) {}
        _activeEntry = null;

        late OverlayEntry entry;
        entry = OverlayEntry(
          builder: (context) {
            final topPadding = MediaQuery.maybeOf(context)?.padding.top ?? 24.0;
            return _BannerWidget(
              title: title,
              message: message,
              type: type,
              topPadding: topPadding,
              onDismiss: () {
                if (_activeEntry == entry) {
                  try {
                    entry.remove();
                  } catch (_) {}
                  _activeEntry = null;
                }
              },
              onTap: onTap,
              duration: duration,
            );
          },
        );

        _activeEntry = entry;
        overlay.insert(entry);
      } catch (e) {
        debugPrint('[InAppNotificationBanner] Error showing banner: $e');
      }
    }

    final binding = WidgetsBinding.instance;
    if (binding.schedulerPhase == SchedulerPhase.persistentCallbacks ||
        binding.buildOwner?.debugBuilding == true) {
      binding.addPostFrameCallback((_) => tryInsert());
    } else {
      tryInsert();
    }
  }
}

class _BannerWidget extends StatefulWidget {
  final String title;
  final String message;
  final InAppNotificationType type;
  final double topPadding;
  final VoidCallback onDismiss;
  final VoidCallback? onTap;
  final Duration duration;

  const _BannerWidget({
    required this.title,
    required this.message,
    required this.type,
    required this.topPadding,
    required this.onDismiss,
    this.onTap,
    required this.duration,
  });

  @override
  State<_BannerWidget> createState() => _BannerWidgetState();
}

class _BannerWidgetState extends State<_BannerWidget>
    with SingleTickerProviderStateMixin {
  late AnimationController _animController;
  late Animation<Offset> _slideAnimation;
  late Animation<double> _fadeAnimation;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 320),
    );

    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, -1.2),
      end: Offset.zero,
    ).animate(CurvedAnimation(
      parent: _animController,
      curve: Curves.easeOutCubic,
    ));

    _fadeAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(
      parent: _animController,
      curve: Curves.easeOut,
    ));

    _animController.forward();

    Future.delayed(widget.duration, () {
      if (mounted) {
        _dismiss();
      }
    });
  }

  void _dismiss() async {
    if (!mounted) return;
    await _animController.reverse();
    widget.onDismiss();
  }

  Color get _accentColor {
    switch (widget.type) {
      case InAppNotificationType.success:
        return AppColors.green;
      case InAppNotificationType.warning:
        return AppColors.amber;
      case InAppNotificationType.pickup:
        return AppColors.greenDark;
      case InAppNotificationType.info:
      default:
        return AppColors.blue;
    }
  }

  IconData get _icon {
    switch (widget.type) {
      case InAppNotificationType.success:
        return Icons.check_circle_rounded;
      case InAppNotificationType.warning:
        return Icons.warning_amber_rounded;
      case InAppNotificationType.pickup:
        return Icons.recycling_rounded;
      case InAppNotificationType.info:
      default:
        return Icons.notifications_active_rounded;
    }
  }

  @override
  void dispose() {
    _animController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Positioned(
      top: widget.topPadding + 10,
      left: 16,
      right: 16,
      child: SlideTransition(
        position: _slideAnimation,
        child: FadeTransition(
          opacity: _fadeAnimation,
          child: Material(
            color: Colors.transparent,
            child: Dismissible(
              key: UniqueKey(),
              direction: DismissDirection.up,
              onDismissed: (_) => widget.onDismiss(),
              child: InkWell(
                onTap: () {
                  _dismiss();
                  widget.onTap?.call();
                },
                borderRadius: BorderRadius.circular(16),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: _accentColor.withValues(alpha: 0.35),
                      width: 1.5,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: _accentColor.withValues(alpha: 0.16),
                        blurRadius: 18,
                        offset: const Offset(0, 8),
                      ),
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.08),
                        blurRadius: 8,
                        offset: const Offset(0, 2),
                      ),
                    ],
                  ),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: _accentColor.withValues(alpha: 0.12),
                          shape: BoxShape.circle,
                        ),
                        child: Icon(_icon, color: _accentColor, size: 22),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    widget.title,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w700,
                                      fontSize: 14,
                                      color: AppColors.ink,
                                    ),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  'Now',
                                  style: TextStyle(
                                    fontSize: 11,
                                    color: Colors.grey.shade500,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 3),
                            Text(
                              widget.message,
                              style: TextStyle(
                                fontSize: 13,
                                color: Colors.grey.shade800,
                                height: 1.3,
                              ),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 8),
                      GestureDetector(
                        onTap: _dismiss,
                        child: Icon(
                          Icons.close_rounded,
                          size: 18,
                          color: Colors.grey.shade400,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
