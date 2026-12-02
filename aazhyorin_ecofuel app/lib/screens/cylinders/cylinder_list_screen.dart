import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../app/routes.dart';
import '../../providers/cylinder_provider.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/cylinder_card.dart';

class CylinderListScreen extends StatefulWidget {
  const CylinderListScreen({super.key});

  @override
  State<CylinderListScreen> createState() => _CylinderListScreenState();
}

class _CylinderListScreenState extends State<CylinderListScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<CylinderProvider>().init();
    });
  }

  @override
  Widget build(BuildContext context) {
    final tabs = ['All', '5 KG', '14.2 KG', '19 KG'];

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: CustomAppBar(
        title: 'EcoFuel Cylinders',
        actions: [
          IconButton(
            tooltip: 'EcoFuel Shop & Cart',
            icon: const Icon(Icons.shopping_cart_outlined),
            onPressed: () => Navigator.pushNamed(context, AppRoutes.cart),
          ),
        ],
      ),
      body: Consumer<CylinderProvider>(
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
              // List
              Expanded(
                child: ListView.builder(
                  padding: const EdgeInsets.symmetric(
                      horizontal: AppSizes.screenPadding),
                  itemCount: provider.filteredCylinders.length,
                  itemBuilder: (context, index) {
                    final cylinder = provider.filteredCylinders[index];
                    return CylinderCard(
                      cylinder: cylinder,
                      onBookNow: () {
                        provider.selectCylinder(cylinder);
                        Navigator.pushNamed(context, AppRoutes.bookCylinder,
                            arguments: cylinder);
                      },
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
