import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../providers/plastic_provider.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/pickup_card.dart';
import '../../widgets/empty_state.dart';

class PPOrdersScreen extends StatefulWidget {
  const PPOrdersScreen({super.key});

  @override
  State<PPOrdersScreen> createState() => _PPOrdersScreenState();
}

class _PPOrdersScreenState extends State<PPOrdersScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<PlasticProvider>().init();
    });
  }

  @override
  Widget build(BuildContext context) {
    final tabs = ['All', 'Scheduled', 'Completed', 'Cancelled'];

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: const CustomAppBar(title: 'My PP Orders'),
      body: Consumer<PlasticProvider>(
        builder: (context, provider, _) {
          return Column(
            children: [
              // Tabs
              Padding(
                padding: const EdgeInsets.all(AppSizes.screenPadding),
                child: Row(
                  children: List.generate(tabs.length, (i) {
                    final isSelected = provider.selectedTabIndex == i;
                    return Expanded(
                      child: GestureDetector(
                        onTap: () => provider.setTabIndex(i),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          margin: EdgeInsets.only(right: i < tabs.length - 1 ? 8 : 0),
                          decoration: BoxDecoration(
                            color: isSelected
                                ? AppColors.primary
                                : AppColors.white,
                            borderRadius:
                                BorderRadius.circular(12),
                            border: Border.all(
                              color: isSelected ? AppColors.primary : AppColors.divider,
                            ),
                          ),
                          child: Text(
                            tabs[i],
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                              color: isSelected
                                  ? AppColors.white
                                  : AppColors.textSecondary,
                            ),
                          ),
                        ),
                      ),
                    );
                  }),
                ),
              ),
              // Orders list
              Expanded(
                child: provider.filteredOrders.isEmpty
                    ? const EmptyStateWidget(
                        icon: Icons.recycling,
                        title: 'No orders found',
                        subtitle: 'Your PP orders will appear here.',
                      )
                    : ListView.builder(
                        padding: const EdgeInsets.symmetric(
                            horizontal: AppSizes.screenPadding),
                        itemCount: provider.filteredOrders.length,
                        itemBuilder: (context, index) {
                          return PickupCard(
                            order: provider.filteredOrders[index],
                          );
                        },
                      ),
              ),
            ],
          );
        },
      ),
    );
  }
}
