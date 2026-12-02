import 'dart:async';
import 'package:flutter/material.dart';
import '../app/routes.dart';
import '../core/constants/app_colors.dart';

class InAppNotificationBanner {
  static OverlayEntry? _currentEntry;
  static Timer? _dismissTimer;

  static void show({
    required String title,
    required String message,
    String category = 'ORDER',
    String? actionUrl,
    BuildContext? context,
    Duration duration = const Duration(seconds: 4),
  }) {
    void tryInsert([int retriesLeft = 3]) {
      final overlayState = AppRoutes.navigatorKey.currentState?.overlay;
      if (overlayState == null) {
        if (retriesLeft > 0) {
          Future.delayed(const Duration(milliseconds: 120), () => tryInsert(retriesLeft - 1));
        }
        return;
      }

      // Remove any existing active banner first
      _dismissTimer?.cancel();
      try {
        _currentEntry?.remove();
      } catch (_) {}
      _currentEntry = null;

      late OverlayEntry entry;
      entry = OverlayEntry(
        builder: (ctx) => _InAppNotificationWidget(
          title: title,
          message: message,
          category: category,
          actionUrl: actionUrl,
          onDismiss: () {
            _dismissTimer?.cancel();
            if (_currentEntry == entry) {
              try {
                entry.remove();
              } catch (_) {}
              _currentEntry = null;
            }
          },
        ),
      );

      _currentEntry = entry;
      overlayState.insert(entry);

      _dismissTimer = Timer(duration, () {
        if (_currentEntry == entry) {
          try {
            entry.remove();
          } catch (_) {}
          _currentEntry = null;
        }
      });
    }

    final binding = WidgetsBinding.instance;
    binding.addPostFrameCallback((_) => tryInsert());
  }
}

class _InAppNotificationWidget extends StatefulWidget {
  final String title;
  final String message;
  final String category;
  final String? actionUrl;
  final VoidCallback onDismiss;

  const _InAppNotificationWidget({
    required this.title,
    required this.message,
    required this.category,
    this.actionUrl,
    required this.onDismiss,
  });

  @override
  State<_InAppNotificationWidget> createState() => _InAppNotificationWidgetState();
}

class _InAppNotificationWidgetState extends State<_InAppNotificationWidget>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<Offset> _offsetAnimation;
  late Animation<double> _fadeAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 320),
    );

    _offsetAnimation = Tween<Offset>(
      begin: const Offset(0, -1.2),
      end: Offset.zero,
    ).animate(CurvedAnimation(
      parent: _controller,
      curve: Curves.easeOutBack,
    ));

    _fadeAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(
      parent: _controller,
      curve: Curves.easeIn,
    ));

    _controller.forward();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _animateAndDismiss() async {
    if (!mounted) return;
    await _controller.reverse();
    widget.onDismiss();
  }

  Color _getCategoryColor(String category) {
    switch (category.toUpperCase()) {
      case 'ORDER':
        return const Color(0xFF1976D2);
      case 'WALLET':
        return AppColors.primary;
      case 'OFFER':
        return const Color(0xFFE65100);
      case 'CONNECTION':
        return const Color(0xFF00897B);
      case 'ALERT':
        return const Color(0xFFD32F2F);
      default:
        return AppColors.primaryDark;
    }
  }

  IconData _getCategoryIcon(String category) {
    switch (category.toUpperCase()) {
      case 'ORDER':
        return Icons.local_shipping_rounded;
      case 'WALLET':
        return Icons.account_balance_wallet_rounded;
      case 'OFFER':
        return Icons.local_offer_rounded;
      case 'CONNECTION':
        return Icons.propane_tank_rounded;
      case 'ALERT':
        return Icons.shield_rounded;
      default:
        return Icons.notifications_active_rounded;
    }
  }

  @override
  Widget build(BuildContext context) {
    final catColor = _getCategoryColor(widget.category);
    final catIcon = _getCategoryIcon(widget.category);
    final topPadding = MediaQuery.maybeOf(context)?.padding.top ?? 24.0;

    return Positioned(
      top: topPadding + 14,
      left: 16,
      right: 16,
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 520),
          child: SlideTransition(
            position: _offsetAnimation,
            child: FadeTransition(
              opacity: _fadeAnimation,
              child: GestureDetector(
                onVerticalDragEnd: (details) {
                  if (details.primaryVelocity != null && details.primaryVelocity! < 0) {
                    _animateAndDismiss();
                  }
                },
                onTap: () {
                  _animateAndDismiss();
                  final target = widget.actionUrl ?? AppRoutes.notifications;
                  final navCtx = AppRoutes.navigatorKey.currentContext;
                  if (navCtx != null) {
                    Navigator.pushNamed(navCtx, target);
                  }
                },
                child: Material(
                  color: Colors.transparent,
                  elevation: 10,
                  shadowColor: Colors.black.withOpacity(0.25),
                  borderRadius: BorderRadius.circular(16),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                        color: catColor.withOpacity(0.35),
                        width: 1.5,
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: catColor.withOpacity(0.12),
                          blurRadius: 18,
                          offset: const Offset(0, 6),
                        ),
                      ],
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        // Category Icon Badge
                        Container(
                          width: 44,
                          height: 44,
                          decoration: BoxDecoration(
                            color: catColor.withOpacity(0.12),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(catIcon, color: catColor, size: 24),
                        ),
                        const SizedBox(width: 12),

                        // Title and Message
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
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.w800,
                                        color: AppColors.textPrimary,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 6),
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 6,
                                      vertical: 2,
                                    ),
                                    decoration: BoxDecoration(
                                      color: catColor.withOpacity(0.1),
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Text(
                                      widget.category.toUpperCase(),
                                      style: TextStyle(
                                        fontSize: 9,
                                        fontWeight: FontWeight.w900,
                                        color: catColor,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 3),
                              Text(
                                widget.message,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: AppColors.textSecondary,
                                  height: 1.25,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 8),

                        // Dismiss button
                        IconButton(
                          padding: EdgeInsets.zero,
                          constraints: const BoxConstraints(minWidth: 28, minHeight: 28),
                          icon: const Icon(Icons.close, size: 18, color: AppColors.textHint),
                          onPressed: _animateAndDismiss,
                        ),
                      ],
                    ),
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
