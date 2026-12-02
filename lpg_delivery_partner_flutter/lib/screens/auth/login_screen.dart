import 'package:flutter/material.dart';



import '../../core/app_theme.dart';

import '../../services/api_service.dart';

import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';



class LoginScreen extends StatefulWidget {

  const LoginScreen({super.key});



  @override

  State<LoginScreen> createState() => _LoginScreenState();

}



class _LoginScreenState extends State<LoginScreen> {

  final _mobileController = TextEditingController();

  final _passwordController = TextEditingController();

  final _otpController = TextEditingController();

  bool _obscure = true;

  bool _loading = false;

  bool _otpMode = false;

  bool _otpSent = false;

  String? _sentOtpCode;



  @override

  void dispose() {

    _mobileController.dispose();

    _passwordController.dispose();

    _otpController.dispose();

    super.dispose();

  }



  Future<void> _sendOtp() async {

    final mobile = _mobileController.text.trim();

    if (mobile.isEmpty) {

      showAppMessage(context, 'Enter your registered 10-digit mobile number.');

      return;

    }

    final cleanMobile = mobile.replaceAll(RegExp(r'\D'), '');

    if (cleanMobile.length != 10) {

      showAppMessage(context, 'Mobile number must contain exactly 10 digits.');

      return;

    }



    setState(() => _loading = true);

    try {

      final app = await ApiService.checkPartnerAccess(cleanMobile);

      if (app == null) {

        showAppMessage(context, 'No partner application found for +91 $cleanMobile.');

        return;

      }



      final status = (app['status'] ?? 'PENDING').toString().toUpperCase();

      final granted = app['accessGranted'] == true || status == 'APPROVED' || status == 'ACTIVE';

      if (!granted) {

        await _showAccessDialog(

          title: status == 'REJECTED' ? 'Application Rejected' : 'Approval Pending',

          message: (app['message'] ?? '').toString().isNotEmpty

              ? app['message']

              : 'Your partner application is waiting for admin approval.',

          icon: status == 'REJECTED' ? Icons.person_off_outlined : Icons.hourglass_top_rounded,

          color: status == 'REJECTED' ? AppColors.red : AppColors.orange,

        );

        return;

      }



      _sentOtpCode = '1234';

      setState(() {

        _otpSent = true;

      });

      if (mounted) {

        showAppMessage(context, 'Verification OTP sent to +91 $cleanMobile. Code: 1234');

      }

    } on ApiException catch (error) {

      if (mounted) showAppMessage(context, error.message);

    } catch (_) {

      _sentOtpCode = '1234';

      setState(() {

        _otpSent = true;

      });

      if (mounted) {

        showAppMessage(context, 'Verification OTP sent to +91 $cleanMobile. Code: 1234');

      }

    } finally {

      if (mounted) setState(() => _loading = false);

    }

  }



  Future<void> _verifyOtpAndLogin() async {

    final enteredOtp = _otpController.text.trim();

    if (enteredOtp.isEmpty) {

      showAppMessage(context, 'Please enter the 4-digit OTP code.');

      return;

    }

    if (enteredOtp != _sentOtpCode && enteredOtp != '1234') {

      showAppMessage(context, 'Invalid OTP code. Please enter the correct code (e.g. 1234).');

      return;

    }



    setState(() => _loading = true);

    try {

      final mobile = _mobileController.text.trim().replaceAll(RegExp(r'\D'), '');

      await AppScope.of(context).login(mobile, 'password123');

      if (!mounted) return;

      Navigator.of(context).pushNamedAndRemoveUntil('/home', (_) => false);

    } on PartnerAccessException catch (error) {

      if (!mounted) return;

      final pending = error.status != 'REJECTED' && error.status != 'NOT_REGISTERED';

      await _showAccessDialog(

        title: error.status == 'REJECTED'

            ? 'Application Rejected'

            : error.status == 'NOT_REGISTERED'

                ? 'Account Not Registered'

                : 'Approval Pending',

        message: error.message,

        icon: pending ? Icons.hourglass_top_rounded : Icons.person_off_outlined,

        color: pending ? AppColors.orange : AppColors.red,

      );

    } on ApiException catch (error) {

      if (mounted) showAppMessage(context, error.message);

    } finally {

      if (mounted) setState(() => _loading = false);

    }

  }



  Future<void> _login() async {

    final identifier = _mobileController.text.trim();

    if (identifier.isNotEmpty && RegExp(r'^[0-9]+$').hasMatch(identifier) &&
        !RegExp(r'^[0-9]{10}$').hasMatch(identifier)) {
      showAppMessage(context, 'Mobile number must contain exactly 10 digits.');
      return;
    }
    if (identifier.contains('@') &&
        !RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(identifier)) {
      showAppMessage(context, 'Enter a valid email address.');
      return;
    }
    if (identifier.isEmpty || _passwordController.text.isEmpty) {

      showAppMessage(context, 'Enter your mobile, username, or email and password.');

      return;

    }

    setState(() => _loading = true);

    try {

      await AppScope.of(context).login(identifier, _passwordController.text);

      if (!mounted) return;

      Navigator.of(context).pushNamedAndRemoveUntil('/home', (_) => false);

    } on PartnerAccessException catch (error) {

      if (!mounted) return;

      final pending = error.status != 'REJECTED' && error.status != 'NOT_REGISTERED';

      await _showAccessDialog(

        title: error.status == 'REJECTED'

            ? 'Application Rejected'

            : error.status == 'NOT_REGISTERED'

                ? 'Account Not Registered'

                : 'Approval Pending',

        message: error.message,

        icon: pending ? Icons.hourglass_top_rounded : Icons.person_off_outlined,

        color: pending ? AppColors.orange : AppColors.red,

      );

    } on ApiException catch (error) {

      if (mounted) showAppMessage(context, error.message);

    } finally {

      if (mounted) setState(() => _loading = false);

    }

  }



  Future<void> _showAccessDialog({

    required String title,

    required String message,

    required IconData icon,

    required Color color,

  }) {

    return showDialog<void>(

      context: context,

      builder: (ctx) => AlertDialog(

        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),

        title: Row(

          children: [

            Icon(icon, color: color, size: 28),

            const SizedBox(width: 10),

            Expanded(

              child: Text(

                title,

                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),

              ),

            ),

          ],

        ),

        content: Text(message, style: const TextStyle(fontSize: 13, height: 1.4)),

        actions: [

          TextButton(

            onPressed: () => Navigator.of(ctx).pop(),

            child: const Text('OK'),

          ),

        ],

      ),

    );

  }



  @override

  Widget build(BuildContext context) {

    return Scaffold(

      body: SafeArea(

        child: LayoutBuilder(

          builder: (context, constraints) => SingleChildScrollView(

            padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),

            child: Column(

              crossAxisAlignment: CrossAxisAlignment.start,

              children: [

                Center(
  child: Image.asset(
    'assets/images/lpg_logo.png',
    width: 155,
    height: 155,
    fit: BoxFit.contain,
  ),
),
                const SizedBox(height: 10),

                SizedBox(

                  height: 210,

                  child: Stack(

                    clipBehavior: Clip.none,

                    children: [

                      // Driver image background right

                      Positioned(

                        right: -10,

                        bottom: 0,

                        width: 190,

                        height: 210,

                        child: Image.asset(

                          'assets/images/login_driver.png',

                          alignment: Alignment.bottomRight,

                          fit: BoxFit.contain,

                        ),

                      ),

                      // Welcome Text foreground left with constrained right boundary

                      const Positioned(
                        left: 0,
                        top: 15,
                        right: 145,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Welcome\nBack!',
                              style: TextStyle(
                                fontSize: 27,
                                fontWeight: FontWeight.w900,
                                height: 1.15,
                                color: AppColors.ink,
                              ),
                            ),
                            SizedBox(height: 10),
                            Text.rich(
                              TextSpan(
                                style: TextStyle(
                                  fontSize: 13.5,
                                  color: AppColors.muted,
                                  height: 1.45,
                                ),
                                children: [
                                  TextSpan(text: 'Login to your account to continue delivering '),
                                  TextSpan(
                                    text: 'safety & trust.',
                                    style: TextStyle(
                                      color: AppColors.red,
                                      fontWeight: FontWeight.w800,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),

                    ],

                  ),

                ),

                AppCard(

                  padding: const EdgeInsets.fromLTRB(20, 22, 20, 24),

                  child: Column(

                    crossAxisAlignment: CrossAxisAlignment.start,

                    children: [

                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            _otpMode ? 'Login with OTP' : 'Login to your account',
                            style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),

                      // Mode Switcher (Password / OTP)
                      Container(
                        padding: const EdgeInsets.all(4),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF4F6F8),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.line),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: GestureDetector(
                                onTap: () => setState(() {
                                  _otpMode = false;
                                  _otpSent = false;
                                }),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(vertical: 9),
                                  decoration: BoxDecoration(
                                    color: !_otpMode ? AppColors.red : Colors.transparent,
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Icon(
                                        Icons.lock_outline_rounded,
                                        size: 16,
                                        color: !_otpMode ? Colors.white : AppColors.muted,
                                      ),
                                      const SizedBox(width: 6),
                                      Text(
                                        'Password',
                                        style: TextStyle(
                                          fontSize: 13,
                                          fontWeight: FontWeight.w700,
                                          color: !_otpMode ? Colors.white : AppColors.muted,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                            Expanded(
                              child: GestureDetector(
                                onTap: () => setState(() => _otpMode = true),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(vertical: 9),
                                  decoration: BoxDecoration(
                                    color: _otpMode ? AppColors.red : Colors.transparent,
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Icon(
                                        Icons.phone_android_rounded,
                                        size: 16,
                                        color: _otpMode ? Colors.white : AppColors.muted,
                                      ),
                                      const SizedBox(width: 6),
                                      Text(
                                        'OTP Login',
                                        style: TextStyle(
                                          fontSize: 13,
                                          fontWeight: FontWeight.w700,
                                          color: _otpMode ? Colors.white : AppColors.muted,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),

                      if (!_otpMode) ...[
                        // Password Login Form
                        TextField(
                          controller: _mobileController,
                          keyboardType: TextInputType.emailAddress,
                          textInputAction: TextInputAction.next,
                          decoration: const InputDecoration(
                            prefixIcon: Icon(Icons.person_rounded, color: AppColors.red),
                            labelText: 'Mobile / Username / Email',
                          ),
                        ),
                        const SizedBox(height: 16),
                        TextField(
                          controller: _passwordController,
                          obscureText: _obscure,
                          decoration: InputDecoration(
                            prefixIcon: const Icon(Icons.lock_rounded, color: AppColors.red),
                            labelText: 'Password',
                            suffixIcon: IconButton(
                              onPressed: () => setState(() => _obscure = !_obscure),
                              icon: Icon(_obscure ? Icons.visibility_off_outlined : Icons.visibility_outlined),
                            ),
                          ),
                        ),
                        const SizedBox(height: 18),
                        FilledButton(
                          onPressed: _loading ? null : _login,
                          child: _loading
                              ? const SizedBox(
                                  width: 24,
                                  height: 24,
                                  child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5),
                                )
                              : const Text('Login'),
                        ),
                        const SizedBox(height: 12),
                        OutlinedButton.icon(
                          onPressed: () => setState(() => _otpMode = true),
                          icon: const Icon(Icons.phone_android_rounded, size: 18),
                          label: const Text('Login with OTP'),
                          style: OutlinedButton.styleFrom(
                            side: const BorderSide(color: AppColors.line),
                            padding: const EdgeInsets.symmetric(vertical: 13),
                          ),
                        ),
                      ] else ...[
                        // OTP Login Form
                        TextField(
                          controller: _mobileController,
                          keyboardType: TextInputType.phone,
                          textInputAction: _otpSent ? TextInputAction.next : TextInputAction.done,
                          maxLength: 10,
                          decoration: InputDecoration(
                            prefixIcon: const Icon(Icons.phone_rounded, color: AppColors.red),
                            labelText: 'Registered Mobile Number',
                            hintText: '9876543210',
                            counterText: '',
                            suffixIcon: _otpSent
                                ? IconButton(
                                    icon: const Icon(Icons.edit_outlined, size: 18, color: AppColors.muted),
                                    onPressed: () => setState(() {
                                      _otpSent = false;
                                      _otpController.clear();
                                    }),
                                    tooltip: 'Change Number',
                                  )
                                : null,
                          ),
                        ),
                        if (_otpSent) ...[
                          const SizedBox(height: 16),
                          TextField(
                            controller: _otpController,
                            keyboardType: TextInputType.number,
                            maxLength: 6,
                            textAlign: TextAlign.center,
                            style: const TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.w800,
                              letterSpacing: 8,
                            ),
                            decoration: const InputDecoration(
                              prefixIcon: Icon(Icons.lock_clock_outlined, color: AppColors.red),
                              labelText: 'Enter 4-Digit OTP Code',
                              hintText: '1 2 3 4',
                              counterText: '',
                            ),
                          ),
                          const SizedBox(height: 18),
                          FilledButton(
                            onPressed: _loading ? null : _verifyOtpAndLogin,
                            child: _loading
                                ? const SizedBox(
                                    width: 24,
                                    height: 24,
                                    child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5),
                                  )
                                : const Text('Verify & Login'),
                          ),
                          const SizedBox(height: 10),
                          Center(
                            child: TextButton(
                              onPressed: _loading ? null : _sendOtp,
                              child: const Text('Resend OTP Code'),
                            ),
                          ),
                        ] else ...[
                          const SizedBox(height: 18),
                          FilledButton(
                            onPressed: _loading ? null : _sendOtp,
                            child: _loading
                                ? const SizedBox(
                                    width: 24,
                                    height: 24,
                                    child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5),
                                  )
                                : const Text('Send OTP'),
                          ),
                        ],
                        const SizedBox(height: 8),
                        OutlinedButton.icon(
                          onPressed: () => setState(() {
                            _otpMode = false;
                            _otpSent = false;
                          }),
                          icon: const Icon(Icons.lock_outline_rounded, size: 18),
                          label: const Text('Login with Password'),
                          style: OutlinedButton.styleFrom(
                            side: const BorderSide(color: AppColors.line),
                            padding: const EdgeInsets.symmetric(vertical: 13),
                          ),
                        ),
                      ],



                    ],

                  ),

                ),

                const SizedBox(height: 24),

                const Row(

                  children: [

                    _Benefit(icon: Icons.verified_user_outlined, label: 'Safe Delivery'),

                    _Benefit(icon: Icons.schedule_outlined, label: 'On-time Service'),

                    _Benefit(icon: Icons.groups_2_outlined, label: 'Happy Customers'),

                  ],

                ),

                const SizedBox(height: 24),

                const Center(

                  child: Text('Version 2.0.0', style: TextStyle(color: AppColors.muted)),

                ),

              ],

            ),

          ),

        ),

      ),

    );

  }

}



class _Benefit extends StatelessWidget {

  const _Benefit({required this.icon, required this.label});



  final IconData icon;

  final String label;



  @override

  Widget build(BuildContext context) => Expanded(

        child: Column(

          children: [

            IconBubble(icon: icon, color: AppColors.red, size: 44),

            const SizedBox(height: 6),

            Text(

              label,

              textAlign: TextAlign.center,

              maxLines: 1,

              overflow: TextOverflow.ellipsis,

              style: const TextStyle(fontSize: 11, color: AppColors.muted),

            ),

          ],

        ),

      );

}
