import 'package:flutter/material.dart';

import '../core/app_routes.dart';
import '../core/app_state.dart';
import '../core/app_theme.dart';
import '../models/pickup.dart';
import '../widgets/common.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  int _tab = 0;
  DateTime? _fromDate;
  DateTime? _toDate;
  String _selectedWasteType = 'All waste types';

  @override
  void initState() {
    super.initState();
    // Load live pickups from backend on screen load safely after initial frame build
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        widget.appState.fetchPickups();
      }
    });
  }

  List<Pickup> get _items {
    var history = widget.appState.pickups.where((pickup) =>
        pickup.status == PickupStatus.completed ||
        pickup.status == PickupStatus.cancelled ||
        pickup.status == PickupStatus.failed);

    if (_tab == 1) {
      history = history.where((item) => item.status == PickupStatus.completed);
    } else if (_tab == 2) {
      history = history.where((item) =>
          item.status == PickupStatus.cancelled ||
          item.status == PickupStatus.failed);
    }

    if (_selectedWasteType != 'All waste types') {
      history = history.where((item) =>
          item.wasteType.toLowerCase().contains(_selectedWasteType.toLowerCase()));
    }

    if (_fromDate != null) {
      history = history.where((item) => !item.date.isBefore(_fromDate!));
    }

    if (_toDate != null) {
      final endOfDay = DateTime(_toDate!.year, _toDate!.month, _toDate!.day, 23, 59, 59);
      history = history.where((item) => !item.date.isAfter(endOfDay));
    }

    final list = history.toList();
    list.sort((a, b) => b.date.compareTo(a.date));
    return list;
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: widget.appState,
      builder: (context, _) {
        final items = _items;
        final isLoading = widget.appState.isLoading;

        return SafeArea(
          bottom: false,
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(18, 14, 18, 7),
                child: Row(
                  children: [
                    const SizedBox(width: 44),
                    Expanded(
                      child: Text(
                        'History',
                        textAlign: TextAlign.center,
                        style: Theme.of(context)
                            .textTheme
                            .headlineMedium
                            ?.copyWith(color: AppColors.greenDark),
                      ),
                    ),
                    IconButton.outlined(
                      onPressed: () => _showFilters(context),
                      icon: Icon(
                        Icons.filter_alt_outlined,
                        color: (_fromDate != null || _toDate != null || _selectedWasteType != 'All waste types')
                            ? AppColors.green
                            : null,
                      ),
                    ),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(18, 10, 18, 11),
                child: Container(
                  padding: const EdgeInsets.all(3),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(13),
                    border: Border.all(color: AppColors.line),
                  ),
                  child: Row(
                    children: List.generate(3, (index) {
                      const labels = ['All', 'Completed', 'Cancelled'];
                      final selected = _tab == index;
                      return Expanded(
                        child: InkWell(
                          onTap: () => setState(() => _tab = index),
                          borderRadius: BorderRadius.circular(10),
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 170),
                            padding: const EdgeInsets.symmetric(vertical: 11),
                            decoration: BoxDecoration(
                              color: selected ? AppColors.green : Colors.transparent,
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Text(
                              labels[index],
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: selected ? Colors.white : AppColors.ink,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                          ),
                        ),
                      );
                    }),
                  ),
                ),
              ),
              Expanded(
                child: RefreshIndicator(
                  onRefresh: () => widget.appState.fetchPickups(),
                  child: isLoading && items.isEmpty
                      ? const Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              CircularProgressIndicator(color: AppColors.green),
                              SizedBox(height: 12),
                              Text('Loading live pickup history...', style: TextStyle(color: AppColors.muted)),
                            ],
                          ),
                        )
                      : items.isEmpty
                          ? ListView(
                              children: [
                                const SizedBox(height: 80),
                                EmptyState(
                                  icon: Icons.history_toggle_off_rounded,
                                  title: 'No pickup history',
                                  message: (_fromDate != null || _toDate != null || _selectedWasteType != 'All waste types')
                                      ? 'No completed pickups match your filters.'
                                      : 'Live pickups completed or cancelled via backend will appear here.',
                                ),
                              ],
                            )
                          : ListView.builder(
                              padding: const EdgeInsets.fromLTRB(18, 4, 18, 118),
                              itemCount: items.length,
                              itemBuilder: (context, index) {
                                final pickup = items[index];
                                final showDate = index == 0 ||
                                    _dateLabel(items[index - 1].date) !=
                                        _dateLabel(pickup.date);
                                return Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    if (showDate) ...[
                                      Padding(
                                        padding: const EdgeInsets.fromLTRB(2, 12, 2, 9),
                                        child: Text(
                                          _dateLabel(pickup.date),
                                          style: Theme.of(context).textTheme.titleMedium,
                                        ),
                                      ),
                                    ],
                                    Padding(
                                      padding: const EdgeInsets.only(bottom: 11),
                                      child: _HistoryCard(
                                        pickup: pickup,
                                        onTap: () => Navigator.of(context).pushNamed(
                                          AppRoutes.historyDetails,
                                          arguments: pickup,
                                        ),
                                      ),
                                    ),
                                  ],
                                );
                              },
                            ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  String _dateLabel(DateTime date) {
    const months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    return '${date.day} ${months[date.month - 1]} ${date.year}';
  }

  void _showFilters(BuildContext context) {
    DateTime? tempFrom = _fromDate;
    DateTime? tempTo = _toDate;
    String tempWasteType = _selectedWasteType;

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (sheetContext) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.fromLTRB(
            20,
            4,
            20,
            MediaQuery.of(sheetContext).viewInsets.bottom + 28,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Filter History',
                      style: Theme.of(context).textTheme.headlineMedium),
                  if (tempFrom != null || tempTo != null || tempWasteType != 'All waste types')
                    TextButton(
                      onPressed: () {
                        setModalState(() {
                          tempFrom = null;
                          tempTo = null;
                          tempWasteType = 'All waste types';
                        });
                      },
                      child: const Text('Reset', style: TextStyle(color: AppColors.red)),
                    ),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: InkWell(
                      onTap: () async {
                        final picked = await showDatePicker(
                          context: sheetContext,
                          initialDate: tempFrom ?? DateTime.now().subtract(const Duration(days: 30)),
                          firstDate: DateTime(2023),
                          lastDate: DateTime.now().add(const Duration(days: 365)),
                        );
                        if (picked != null) {
                          setModalState(() => tempFrom = picked);
                        }
                      },
                      child: InputDecorator(
                        decoration: const InputDecoration(
                          labelText: 'From Date',
                          prefixIcon: Icon(Icons.calendar_today_outlined, size: 18),
                        ),
                        child: Text(
                          tempFrom != null
                              ? '${tempFrom!.day}/${tempFrom!.month}/${tempFrom!.year}'
                              : 'Select date',
                          style: TextStyle(
                            fontSize: 13,
                            color: tempFrom != null ? AppColors.ink : AppColors.muted,
                          ),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: InkWell(
                      onTap: () async {
                        final picked = await showDatePicker(
                          context: sheetContext,
                          initialDate: tempTo ?? DateTime.now(),
                          firstDate: DateTime(2023),
                          lastDate: DateTime.now().add(const Duration(days: 365)),
                        );
                        if (picked != null) {
                          setModalState(() => tempTo = picked);
                        }
                      },
                      child: InputDecorator(
                        decoration: const InputDecoration(
                          labelText: 'To Date',
                          prefixIcon: Icon(Icons.calendar_today_outlined, size: 18),
                        ),
                        child: Text(
                          tempTo != null
                              ? '${tempTo!.day}/${tempTo!.month}/${tempTo!.year}'
                              : 'Select date',
                          style: TextStyle(
                            fontSize: 13,
                            color: tempTo != null ? AppColors.ink : AppColors.muted,
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              DropdownButtonFormField<String>(
                value: tempWasteType,
                decoration: const InputDecoration(
                  labelText: 'Waste Type',
                  prefixIcon: Icon(Icons.recycling_rounded),
                ),
                items: const [
                  'All waste types',
                  'Mixed Plastic',
                  'PET Bottles',
                  'Plastic Bags',
                  'Hard Plastic',
                  'Industrial Plastic Scrap',
                  'HDPE Containers',
                ]
                    .map((item) => DropdownMenuItem(value: item, child: Text(item)))
                    .toList(),
                onChanged: (val) {
                  if (val != null) {
                    setModalState(() => tempWasteType = val);
                  }
                },
              ),
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  onPressed: () {
                    setState(() {
                      _fromDate = tempFrom;
                      _toDate = tempTo;
                      _selectedWasteType = tempWasteType;
                    });
                    Navigator.pop(sheetContext);
                  },
                  child: const Text('Apply Filters'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _HistoryCard extends StatelessWidget {
  const _HistoryCard({required this.pickup, required this.onTap});

  final Pickup pickup;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final completed = pickup.status == PickupStatus.completed;
    final accent = completed ? AppColors.green : AppColors.red;
    return SoftCard(
      onTap: onTap,
      child: Column(
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: 68,
                child: Column(
                  children: [
                    CircleAvatar(
                      radius: 23,
                      backgroundColor:
                          completed ? AppColors.greenSoft : const Color(0xFFFFE9E9),
                      child: Icon(
                        completed ? Icons.check_rounded : Icons.close_rounded,
                        color: accent,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(pickup.time,
                        style: const TextStyle(
                            fontSize: 12, fontWeight: FontWeight.w800)),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(pickup.customer,
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 4),
                    Text(
                      pickup.address,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 100),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    StatusPill(status: pickup.status),
                    const SizedBox(height: 5),
                    Text(
                      '#${pickup.displayId}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(color: accent, fontWeight: FontWeight.w800, fontSize: 11),
                    ),
                    const Icon(Icons.chevron_right_rounded, color: AppColors.muted),
                  ],
                ),
              ),
            ],
          ),
          const Divider(height: 23),
          if (completed)
            Row(
              children: [
                Expanded(
                  child: _HistoryMetric(
                    icon: Icons.recycling_rounded,
                    value: pickup.wasteType,
                    label: 'Waste Type',
                  ),
                ),
                Expanded(
                  child: _HistoryMetric(
                    icon: Icons.scale_outlined,
                    value: pickup.actualWeight ?? pickup.expectedWeight,
                    label: 'Weight',
                  ),
                ),
                Expanded(
                  child: _HistoryMetric(
                    icon: Icons.currency_rupee_rounded,
                    value: '₹${pickup.earnings.toStringAsFixed(0)}',
                    label: 'Earnings',
                  ),
                ),
                Expanded(
                  child: _HistoryMetric(
                    icon: Icons.star_outline_rounded,
                    value: '+${pickup.points} pts',
                    label: 'Points',
                  ),
                ),
              ],
            )
          else
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFFFF0F0),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Row(
                children: [
                  const Icon(Icons.info_outline_rounded,
                      color: AppColors.red, size: 18),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      pickup.cancelReason ?? 'Pickup could not be completed',
                      style: const TextStyle(color: Color(0xFFB42318)),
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

class _HistoryMetric extends StatelessWidget {
  const _HistoryMetric({
    required this.icon,
    required this.value,
    required this.label,
  });

  final IconData icon;
  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Icon(icon, color: AppColors.green, size: 21),
        const SizedBox(height: 5),
        Text(value,
            textAlign: TextAlign.center,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800)),
        Text(label,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 9)),
      ],
    );
  }
}

class PickupHistoryDetailsScreen extends StatelessWidget {
  const PickupHistoryDetailsScreen({super.key, required this.pickup});

  final Pickup pickup;

  @override
  Widget build(BuildContext context) {
    final completed = pickup.status == PickupStatus.completed;
    return Scaffold(
      appBar: AppBar(title: const Text('History Details')),
      body: ListView(
        padding: pagePadding,
        children: [
          SoftCard(
            color: completed ? AppColors.greenPale : const Color(0xFFFFF3F3),
            child: Row(
              children: [
                IconBubble(
                  completed ? Icons.check_circle_rounded : Icons.event_busy_rounded,
                  size: 58,
                  color: completed ? AppColors.green : AppColors.red,
                  background: completed
                      ? AppColors.greenSoft
                      : const Color(0xFFFFE6E6),
                ),
                const SizedBox(width: 13),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        completed ? 'Pickup Completed' : pickup.status.label,
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: 3),
                      Text('#${pickup.id} • ${pickup.time}'),
                    ],
                  ),
                ),
                StatusPill(status: pickup.status),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Customer & Location',
                    style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 13),
                Row(
                  children: [
                    const IconBubble(Icons.person_outline_rounded),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(pickup.customer,
                              style: Theme.of(context).textTheme.titleMedium),
                          Text(pickup.address,
                              style: Theme.of(context).textTheme.bodyMedium),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Pickup Information',
                    style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 8),
                _HistoryDetailLine(label: 'Waste Type', value: pickup.wasteType),
                _HistoryDetailLine(
                    label: 'Weight',
                    value: pickup.actualWeight ?? pickup.expectedWeight),
                _HistoryDetailLine(label: 'Quantity', value: '${pickup.bags} bags'),
                if (completed) ...[
                  _HistoryDetailLine(
                      label: 'Earnings',
                      value: '₹${pickup.earnings.toStringAsFixed(2)}'),
                  _HistoryDetailLine(
                      label: 'Points', value: '+${pickup.points} pts'),
                ] else
                  _HistoryDetailLine(
                    label: 'Reason',
                    value: pickup.cancelReason ?? 'Not completed',
                  ),
              ],
            ),
          ),
          if (completed) ...[
            const SizedBox(height: 14),
            const SoftCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Verification Evidence',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                  SizedBox(height: 13),
                  Row(
                    children: [
                      Expanded(
                        child: _HistoryEvidence(
                            icon: Icons.delete_outline_rounded, label: 'Waste'),
                      ),
                      SizedBox(width: 9),
                      Expanded(
                        child: _HistoryEvidence(
                            icon: Icons.scale_outlined, label: 'Weight'),
                      ),
                      SizedBox(width: 9),
                      Expanded(
                        child: _HistoryEvidence(
                            icon: Icons.location_on_outlined, label: 'Location'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
          const SizedBox(height: 18),
          OutlinedButton.icon(
            onPressed: () => showAppSnackBar(context, 'Receipt ready to share'),
            icon: const Icon(Icons.share_outlined),
            label: const Text('Share Pickup Receipt'),
          ),
        ],
      ),
    );
  }
}

class _HistoryDetailLine extends StatelessWidget {
  const _HistoryDetailLine({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 105,
            child: Text(label, style: Theme.of(context).textTheme.bodyMedium),
          ),
          Expanded(
            child: Text(value,
                textAlign: TextAlign.right,
                style: const TextStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }
}

class _HistoryEvidence extends StatelessWidget {
  const _HistoryEvidence({required this.icon, required this.label});

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 100,
      decoration: BoxDecoration(
        color: AppColors.greenPale,
        borderRadius: BorderRadius.circular(13),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, color: AppColors.green, size: 34),
          const SizedBox(height: 6),
          Text(label, style: const TextStyle(fontWeight: FontWeight.w700)),
        ],
      ),
    );
  }
}
