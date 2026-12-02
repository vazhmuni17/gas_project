import 'package:flutter/material.dart';
import '../../core/app_theme.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: SingleChildScrollView(
          child: Column(
            children: [
              // Top Banner Area with Logo and Driver Graphic
              Container(
                color: const Color(0xFFF9FAFB),
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
                child: Column(
                  children: [
                    // App Bar Row with EN selector
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            Container(
                              width: 38,
                              height: 38,
                              padding: const EdgeInsets.all(4),
                              decoration: BoxDecoration(
                                color: AppColors.red,
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Image.asset('assets/images/cylinder.png', fit: BoxFit.contain),
                            ),
                            const SizedBox(width: 8),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: const [
                                Text(
                                  'LPG',
                                  style: TextStyle(
                                    color: AppColors.red,
                                    fontSize: 18,
                                    fontWeight: FontWeight.w900,
                                    height: 1.0,
                                  ),
                                ),
                                Text(
                                  'DELIVERY',
                                  style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: AppColors.ink),
                                ),
                              ],
                            ),
                          ],
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            border: Border.all(color: Colors.grey.shade300),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Row(
                            children: const [
                              Icon(Icons.language, size: 14, color: AppColors.ink),
                              SizedBox(width: 4),
                              Text('EN ▾', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.ink)),
                            ],
                          ),
                        ),
                      ],
                    ),

                    const SizedBox(height: 16),

                    // Driver & Truck Graphic Banner
                    SizedBox(
                      height: 180,
                      child: Stack(
                        clipBehavior: Clip.none,
                        children: [
                          Positioned(
                            left: 0,
                            top: 10,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: const [
                                Text(
                                  'Welcome!',
                                  style: TextStyle(
                                    fontSize: 26,
                                    fontWeight: FontWeight.w900,
                                    color: AppColors.ink,
                                  ),
                                ),
                                SizedBox(height: 6),
                                Text.rich(
                                  TextSpan(
                                    style: TextStyle(fontSize: 13, color: AppColors.muted, height: 1.3),
                                    children: [
                                      TextSpan(text: 'Safe '),
                                      TextSpan(text: 'Gas. On Time.\n', style: TextStyle(color: AppColors.red, fontWeight: FontWeight.bold)),
                                      TextSpan(text: 'Every Time.', style: TextStyle(color: AppColors.red, fontWeight: FontWeight.bold)),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Positioned(
                            right: -10,
                            bottom: 0,
                            width: 200,
                            height: 175,
                            child: Image.asset(
                              'assets/images/login_driver.png',
                              alignment: Alignment.bottomRight,
                              fit: BoxFit.contain,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),

              // Get Started Card Section
              Container(
                transform: Matrix4.translationValues(0, -15, 0),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
                  boxShadow: [
                    BoxShadow(color: Colors.black12, blurRadius: 10, offset: Offset(0, -4)),
                  ],
                ),
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Get Started',
                      style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: AppColors.ink),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Choose how you want to continue',
                      style: TextStyle(fontSize: 13, color: AppColors.muted),
                    ),
                    const SizedBox(height: 20),

                    // Card 1: Login to My Account
                    GestureDetector(
                      onTap: () {
                        Navigator.of(context).pushNamed('/login');
                      },
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF3F9F4),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: const Color(0xFFD6EBDC)),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 44,
                              height: 44,
                              decoration: const BoxDecoration(
                                color: Color(0xFF0D652D),
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(Icons.person_outline, color: Colors.white, size: 24),
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: const [
                                  Text(
                                    'Login to My Account',
                                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.ink),
                                  ),
                                  SizedBox(height: 2),
                                  Text(
                                    'Already have an account?\nLogin to continue.',
                                    style: TextStyle(fontSize: 11.5, color: AppColors.muted),
                                  ),
                                ],
                              ),
                            ),
                            const Icon(Icons.arrow_forward, color: AppColors.ink, size: 20),
                          ],
                        ),
                      ),
                    ),

                    const SizedBox(height: 14),

                    // Divider with OR
                    Row(
                      children: const [
                        Expanded(child: Divider()),
                        Padding(
                          padding: EdgeInsets.symmetric(horizontal: 12),
                          child: Text('OR', style: TextStyle(color: AppColors.muted, fontSize: 12, fontWeight: FontWeight.bold)),
                        ),
                        Expanded(child: Divider()),
                      ],
                    ),

                    const SizedBox(height: 14),

                    // Card 2: Apply as a Partner
                    GestureDetector(
                      onTap: () {
                        Navigator.of(context).pushNamed('/signup');
                      },
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFFFBEB),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: const Color(0xFFFDE68A)),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 44,
                              height: 44,
                              decoration: const BoxDecoration(
                                color: Color(0xFFF59E0B),
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(Icons.person_add_outlined, color: Colors.white, size: 24),
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: const [
                                  Text(
                                    'Apply as a Partner',
                                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: AppColors.ink),
                                  ),
                                  SizedBox(height: 2),
                                  Text(
                                    'Join as a delivery partner.\nGet approved and start earning.',
                                    style: TextStyle(fontSize: 11.5, color: AppColors.muted),
                                  ),
                                ],
                              ),
                            ),
                            const Icon(Icons.arrow_forward, color: AppColors.ink, size: 20),
                          ],
                        ),
                      ),
                    ),

                    const SizedBox(height: 28),

                    // Benefits Footer Icons
                    Row(
                      children: [
                        _FeatureBubble(icon: Icons.verified_user_outlined, label: 'Safe Delivery'),
                        _FeatureBubble(icon: Icons.schedule_outlined, label: 'On-time Service'),
                        _FeatureBubble(icon: Icons.groups_2_outlined, label: 'Happy Customers'),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _FeatureBubble extends StatelessWidget {
  const _FeatureBubble({required this.icon, required this.label});

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: const Color(0xFFFFF0F1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: AppColors.red, size: 22),
          ),
          const SizedBox(height: 6),
          Text(
            label,
            style: const TextStyle(fontSize: 11, color: AppColors.muted, fontWeight: FontWeight.w600),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}
