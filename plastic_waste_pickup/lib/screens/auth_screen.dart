import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';

import '../core/app_routes.dart';
import '../core/app_state.dart';
import '../core/app_theme.dart';
import '../services/app_notification_service.dart';
import '../services/outside_notification/outside_notification.dart';
import '../widgets/common.dart';
import '../widgets/in_app_notification_banner.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1100),
    )..forward();
    _openNext();
  }

  Future<void> _openNext() async {
    await Future<void>.delayed(const Duration(milliseconds: 1550));
    if (!mounted) return;
    Navigator.of(context).pushReplacementNamed(
      widget.appState.isLoggedIn ? AppRoutes.home : AppRoutes.welcome,
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        width: double.infinity,
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFF075B31), AppColors.green, Color(0xFF159552)],
          ),
        ),
        child: SafeArea(
          child: LayoutBuilder(
            builder: (context, constraints) => SingleChildScrollView(
              child: ConstrainedBox(
                constraints: BoxConstraints(minHeight: constraints.maxHeight),
                child: IntrinsicHeight(
                  child: Column(
                    children: [
                      const Spacer(flex: 2),
                      ScaleTransition(
                        scale: CurvedAnimation(
                          parent: _controller,
                          curve: Curves.elasticOut,
                        ),
                        child: Container(
                          width: 122,
                          height: 122,
                          decoration: const BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                            boxShadow: [
                              BoxShadow(
                                color: Color(0x33000000),
                                blurRadius: 30,
                                offset: Offset(0, 14),
                              ),
                            ],
                          ),
                          child: ClipOval(
                            child: Image.asset(
                              'assets/images/plastic_logo.png',
                              width: 112,
                              height: 112,
                              fit: BoxFit.contain,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(height: 27),
                      const Text(
                        'Plastic Waste Pickup',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 29,
                          fontWeight: FontWeight.w800,
                          letterSpacing: -.5,
                        ),
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Collect today. Protect tomorrow.',
                        style: TextStyle(color: Color(0xFFDDF5E5), fontSize: 15),
                      ),
                      const Spacer(flex: 2),
                      const _LoadingDots(),
                      const SizedBox(height: 13),
                      const Text(
                        'Preparing your pickup schedule…',
                        style: TextStyle(color: Color(0xFFDDF5E5), fontSize: 13),
                      ),
                      const SizedBox(height: 40),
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

class _LoadingDots extends StatelessWidget {
  const _LoadingDots();

  @override
  Widget build(BuildContext context) {
    return const SizedBox(
      width: 36,
      height: 36,
      child: CircularProgressIndicator(
        strokeWidth: 3,
        color: Colors.white,
        backgroundColor: Color(0x33FFFFFF),
      ),
    );
  }
}

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _mobile = TextEditingController();
  final _password = TextEditingController();
  bool _obscure = true;
  bool _loading = false;
  String? _formError;

  @override
  void dispose() {
    _mobile.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _login() async {
    FocusScope.of(context).unfocus();
    setState(() => _formError = null);
    if (!_formKey.currentState!.validate()) return;
    OutsideNotification.requestPermission();
    setState(() => _loading = true);
    final result = await widget.appState.login(_mobile.text, _password.text);
    if (!mounted) return;
    setState(() => _loading = false);
    switch (result) {
      case LoginResult.success:
        Navigator.of(context).pushReplacementNamed(AppRoutes.home);
        AppNotificationService.instance.dispatch(
          title: 'Welcome Back, ${widget.appState.agentFirstName}! 👋',
          message: 'Logged in successfully. You are online and ready to receive pickups.',
          type: InAppNotificationType.success,
          tag: 'login_welcome',
        );
        return;
      case LoginResult.notFound:
        setState(() => _formError =
            'No partner account found for this mobile or email. Please click "Apply as a Partner" below.');
        break;
      case LoginResult.pendingApproval:
        setState(() => _formError =
            'Your application is PENDING admin approval. Please wait for the admin to approve your account in the Admin Panel.');
        break;
      case LoginResult.rejected:
        setState(() => _formError =
            'Your partner application was REJECTED by the admin team.');
        break;
      case LoginResult.invalidCredentials:
        setState(() => _formError = 'Invalid credentials. Please verify your mobile/email and password.');
        break;
      case LoginResult.backendError:
        setState(() => _formError = 'Backend connection error. Please ensure backend server is running.');
        break;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF4FAF5),
      body: SafeArea(
        bottom: false,
        child: SingleChildScrollView(
          child: Column(
            children: [
              const _LoginHero(),
              Transform.translate(
                offset: const Offset(0, -26),
                child: Container(
                  margin: const EdgeInsets.symmetric(horizontal: 14),
                  padding: const EdgeInsets.fromLTRB(22, 24, 22, 26),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(28),
                    boxShadow: const [
                      BoxShadow(
                        color: Color(0x12101828),
                        blurRadius: 26,
                        offset: Offset(0, 10),
                      ),
                    ],
                  ),
                  child: Form(
                    key: _formKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Login to your account',
                            style: Theme.of(context).textTheme.titleLarge),
                        const SizedBox(height: 4),
                        Text('Enter your details to get started',
                            style: Theme.of(context).textTheme.bodyMedium),
                        const SizedBox(height: 22),
                        TextFormField(
                          controller: _mobile,
                          keyboardType: TextInputType.emailAddress,
                          autofillHints: const [
                            AutofillHints.username,
                            AutofillHints.email,
                            AutofillHints.telephoneNumber,
                          ],
                          decoration: const InputDecoration(
                            prefixIcon:
                                Icon(Icons.person_outline, color: AppColors.green),
                            labelText: 'Mobile Number or Email',
                            hintText: 'Enter 10-digit mobile or email address',
                          ),
                          validator: (value) {
                            if (value == null || value.trim().isEmpty) {
                              return 'Please enter your mobile number or email';
                            }
                            final clean = value.trim();
                            if (clean.contains('@')) {
                              if (!RegExp(r'^[^@]+@[^@]+\.[^@]+$').hasMatch(clean)) {
                                return 'Enter a valid email address';
                              }
                            } else {
                              final digits = clean.replaceAll(RegExp(r'\D'), '');
                              if (digits.length != 10) {
                                return 'Enter a valid 10-digit mobile number or email';
                              }
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 14),
                        TextFormField(
                          controller: _password,
                          obscureText: _obscure,
                          autofillHints: const [AutofillHints.password],
                          decoration: InputDecoration(
                            prefixIcon: const Icon(Icons.lock_outline,
                                color: AppColors.green),
                            labelText: 'Password',
                            suffixIcon: IconButton(
                              onPressed: () => setState(() => _obscure = !_obscure),
                              icon: Icon(_obscure
                                  ? Icons.visibility_outlined
                                  : Icons.visibility_off_outlined),
                            ),
                          ),
                          validator: (value) => value == null || value.length < 4
                              ? 'Password must have at least 4 characters'
                              : null,
                        ),
                        Align(
                          alignment: Alignment.centerRight,
                          child: TextButton(
                            onPressed: () => Navigator.of(context).pushNamed(AppRoutes.forgotPassword),
                            child: const Text('Forgot Password?'),
                          ),
                        ),
                        if (_formError != null) ...[
                          Container(
                            width: double.infinity,
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: const Color(0xFFFFEEEE),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Icon(Icons.error_outline,
                                    size: 20, color: AppColors.red),
                                const SizedBox(width: 9),
                                Expanded(
                                  child: Text(
                                    _formError!,
                                    style: const TextStyle(
                                      color: Color(0xFFB42318),
                                      fontSize: 13,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 14),
                        ],
                        SizedBox(
                          width: double.infinity,
                          child: FilledButton(
                            onPressed: _loading ? null : _login,
                            child: _loading
                                ? const SizedBox(
                                    width: 22,
                                    height: 22,
                                    child: CircularProgressIndicator(
                                      color: Colors.white,
                                      strokeWidth: 2.5,
                                    ),
                                  )
                                : const Text('Login'),
                          ),
                        ),
                        const SizedBox(height: 18),
                        const _OrDivider(),
                        const SizedBox(height: 18),
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton.icon(
                            onPressed: () => Navigator.of(context).pushNamed(
                              AppRoutes.otpLogin,
                              arguments: _mobile.text,
                            ),
                            icon: const Icon(Icons.sms_outlined),
                            label: const Text('Login with OTP'),
                          ),
                        ),
                        const SizedBox(height: 19),
                        const SizedBox(height: 16),
                        const EcoBanner(
                          icon: Icons.verified_user_outlined,
                          title: 'Thank you for making a difference!',
                          subtitle: 'Every pickup counts.',
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _LoginHero extends StatelessWidget {
  const _LoginHero();

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 220,
      width: double.infinity,
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFFE8F5E9), Color(0xFFC8E6C9)],
        ),
      ),
      child: Stack(
        children: [
          Positioned(
            right: 18,
            bottom: 24,
            child: Opacity(
              opacity: 0.90,
              child: Image.asset(
                'assets/images/plastic_logo.png',
                width: 120,
                height: 120,
                fit: BoxFit.contain,
              ),
            ),
          ),
          Positioned(
            top: 42,
            left: 24,
            right: 140,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Welcome Back!',
                  style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                        color: const Color(0xFF0F5229),
                        fontWeight: FontWeight.w900,
                      ),
                ),
                const SizedBox(height: 6),
                Text(
                  'Login to continue your work and keep the city clean.',
                  style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                        color: const Color(0xFF1B5E20),
                        fontWeight: FontWeight.w600,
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

class _OrDivider extends StatelessWidget {
  const _OrDivider();

  @override
  Widget build(BuildContext context) {
    return const Row(
      children: [
        Expanded(child: Divider()),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: 14),
          child: Text('OR', style: TextStyle(color: AppColors.muted)),
        ),
        Expanded(child: Divider()),
      ],
    );
  }
}

class OtpLoginScreen extends StatefulWidget {
  const OtpLoginScreen({
    super.key,
    required this.appState,
    required this.initialMobile,
  });

  final AppState appState;
  final String initialMobile;

  @override
  State<OtpLoginScreen> createState() => _OtpLoginScreenState();
}

class _OtpLoginScreenState extends State<OtpLoginScreen> {
  late final TextEditingController _mobile;
  final _otp = TextEditingController();
  bool _sent = false;
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    _mobile = TextEditingController(text: widget.initialMobile);
  }

  @override
  void dispose() {
    _mobile.dispose();
    _otp.dispose();
    super.dispose();
  }

  Future<void> _continue() async {
    if (!_sent) {
      if (!RegExp(r'^[0-9]{10}$').hasMatch(_mobile.text)) {
        showAppSnackBar(context, 'Enter a valid 10-digit mobile number',
            icon: Icons.error_outline);
        return;
      }
      setState(() => _sent = true);
      showAppSnackBar(context, 'Demo OTP sent successfully');
      return;
    }
    if (!RegExp(r'^[0-9]{6}$').hasMatch(_otp.text)) {
      showAppSnackBar(context, 'Enter the 6-digit OTP', icon: Icons.error_outline);
      return;
    }
    setState(() => _loading = true);
    await Future<void>.delayed(const Duration(milliseconds: 650));
    await widget.appState.loginWithOtp();
    if (!mounted) return;
    Navigator.of(context).pushNamedAndRemoveUntil(
      AppRoutes.home,
      (_) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Login with OTP')),
      body: ListView(
        padding: pagePadding,
        children: [
          const SizedBox(height: 22),
          const Center(child: IconBubble(Icons.sms_outlined, size: 86)),
          const SizedBox(height: 20),
          Text(
            _sent ? 'Verify your mobile' : 'Enter your mobile number',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.headlineMedium,
          ),
          const SizedBox(height: 8),
          Text(
            _sent
                ? 'Enter the six-digit demo code sent to +91 ${_mobile.text}'
                : 'We will send a one-time verification code.',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodyMedium,
          ),
          const SizedBox(height: 30),
          TextField(
            controller: _mobile,
            enabled: !_sent,
            maxLength: 10,
            keyboardType: TextInputType.phone,
            inputFormatters: [
                FilteringTextInputFormatter.digitsOnly,
                LengthLimitingTextInputFormatter(10),
              ],
            decoration: const InputDecoration(
              counterText: '',
              labelText: 'Mobile Number',
              prefixText: '+91  ',
              prefixIcon: Icon(Icons.call_outlined),
            ),
          ),
          if (_sent) ...[
            const SizedBox(height: 16),
            TextField(
              controller: _otp,
              maxLength: 6,
              keyboardType: TextInputType.number,
              textAlign: TextAlign.center,
              inputFormatters: [
                FilteringTextInputFormatter.digitsOnly,
                LengthLimitingTextInputFormatter(6),
              ],
              style: const TextStyle(
                fontSize: 25,
                letterSpacing: 12,
                fontWeight: FontWeight.w800,
              ),
              decoration: const InputDecoration(
                counterText: '',
                hintText: '••••••',
              ),
            ),
          ],
          const SizedBox(height: 22),
          FilledButton(
            onPressed: _loading ? null : _continue,
            child: _loading
                ? const SizedBox(
                    width: 22,
                    height: 22,
                    child: CircularProgressIndicator(
                        strokeWidth: 2.5, color: Colors.white),
                  )
                : Text(_sent ? 'Verify & Login' : 'Send OTP'),
          ),
          if (_sent)
            TextButton(
              onPressed: () => showAppSnackBar(context, 'A new demo OTP was sent.'),
              child: const Text('Resend OTP'),
            ),
        ],
      ),
    );
  }
}

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  final _mobile = TextEditingController();
  bool _sent = false;

  @override
  void dispose() {
    _mobile.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Forgot Password')),
      body: ListView(
        padding: pagePadding,
        children: [
          const SizedBox(height: 30),
          Center(
            child: IconBubble(
              _sent ? Icons.mark_email_read_outlined : Icons.lock_reset_rounded,
              size: 92,
            ),
          ),
          const SizedBox(height: 24),
          Text(
            _sent ? 'Reset link sent' : 'Reset your password',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.headlineMedium,
          ),
          const SizedBox(height: 8),
          Text(
            _sent
                ? 'A secure reset link has been sent to the mobile number registered with your account.'
                : 'Enter your registered mobile number. Your organisation can connect this action to SMS or email.',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodyMedium,
          ),
          const SizedBox(height: 28),
          if (!_sent)
            TextField(
              controller: _mobile,
              maxLength: 10,
              keyboardType: TextInputType.phone,
              inputFormatters: [
                FilteringTextInputFormatter.digitsOnly,
                LengthLimitingTextInputFormatter(10),
              ],
              decoration: const InputDecoration(
                counterText: '',
                labelText: 'Registered Mobile Number',
                prefixIcon: Icon(Icons.call_outlined),
              ),
            ),
          const SizedBox(height: 18),
          FilledButton(
            onPressed: () {
              if (!_sent && !RegExp(r'^[0-9]{10}$').hasMatch(_mobile.text)) {
                showAppSnackBar(context, 'Enter a valid mobile number',
                    icon: Icons.error_outline);
                return;
              }
              if (_sent) {
                Navigator.pop(context);
              } else {
                setState(() => _sent = true);
              }
            },
            child: Text(_sent ? 'Back to Login' : 'Send Reset Link'),
          ),
        ],
      ),
    );
  }
}

class SignUpScreen extends StatefulWidget {
  const SignUpScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<SignUpScreen> createState() => _SignUpScreenState();
}

class _SignUpScreenState extends State<SignUpScreen> {
  final _formKey = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _mobile = TextEditingController();
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _confirmPassword = TextEditingController();
  bool _agreed = false;

  @override
  void dispose() {
    _name.dispose();
    _mobile.dispose();
    _email.dispose();
    _password.dispose();
    _confirmPassword.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Create Agent Account')),
      body: Form(
        key: _formKey,
        autovalidateMode: AutovalidateMode.onUserInteraction,
        child: ListView(
          padding: pagePadding,
          children: [
            const EcoBanner(
              icon: Icons.badge_outlined,
              title: 'Join the green workforce',
              subtitle: 'Your account will be reviewed by an administrator.',
            ),
            const SizedBox(height: 20),
            TextFormField(
              controller: _name,
              textCapitalization: TextCapitalization.words,
              decoration: const InputDecoration(
                labelText: 'Full Name',
                prefixIcon: Icon(Icons.person_outline),
              ),
              validator: (value) => value == null || value.trim().length < 3
                  ? 'Enter your full name'
                  : null,
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _mobile,
              maxLength: 10,
              keyboardType: TextInputType.phone,
              inputFormatters: [
                FilteringTextInputFormatter.digitsOnly,
                LengthLimitingTextInputFormatter(10),
              ],
              decoration: const InputDecoration(
                counterText: '',
                labelText: 'Mobile Number',
                prefixIcon: Icon(Icons.call_outlined),
              ),
              validator: (value) => value == null || !RegExp(r'^[0-9]{10}$').hasMatch(value)
                  ? 'Enter a valid 10-digit mobile number'
                  : null,
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _email,
              keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(
                labelText: 'Email Address',
                prefixIcon: Icon(Icons.email_outlined),
              ),
              validator: (value) => value == null || !RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(value.trim())
                  ? 'Enter a valid email address'
                  : null,
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _password,
              obscureText: true,
              decoration: const InputDecoration(
                labelText: 'Create Password',
                prefixIcon: Icon(Icons.lock_outline),
              ),
              validator: (value) => value == null || value.length < 8
                  ? 'Use at least 8 characters'
                  : null,
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _confirmPassword,
              obscureText: true,
              decoration: const InputDecoration(
                labelText: 'Confirm Password',
                prefixIcon: Icon(Icons.lock_reset_outlined),
              ),
              validator: (value) => value != _password.text
                  ? 'Passwords do not match'
                  : null,
            ),
            const SizedBox(height: 10),
            CheckboxListTile(
              contentPadding: EdgeInsets.zero,
              value: _agreed,
              activeColor: AppColors.green,
              onChanged: (value) => setState(() => _agreed = value ?? false),
              title: const Text(
                'I agree to the agent terms, safety rules and privacy policy.',
                style: TextStyle(fontSize: 13),
              ),
              controlAffinity: ListTileControlAffinity.leading,
            ),
            const SizedBox(height: 18),
            FilledButton(
              onPressed: () {
                if (!_formKey.currentState!.validate()) return;
                if (!_agreed) {
                  showAppSnackBar(context, 'Please accept the agent terms',
                      icon: Icons.error_outline);
                  return;
                }
                showDialog<void>(
                  context: context,
                  builder: (dialogContext) => AlertDialog(
                    icon: const Icon(Icons.check_circle_rounded,
                        color: AppColors.green, size: 44),
                    title: const Text('Application submitted'),
                    content: const Text(
                      'Your agent account will become available after document verification.',
                    ),
                    actions: [
                      FilledButton(
                        onPressed: () {
                          Navigator.pop(dialogContext);
                          Navigator.pop(context);
                        },
                        child: const Text('Done'),
                      ),
                    ],
                  ),
                );
              },
              child: const Text('Submit Application'),
            ),
          ],
        ),
      ),
    );
  }
}

class WelcomeAuthScreen extends StatelessWidget {
  const WelcomeAuthScreen({super.key, required this.appState});

  final AppState appState;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF4FAF5),
      body: SafeArea(
        child: SingleChildScrollView(
          child: Column(
            children: [
              Container(
                width: double.infinity,
                padding: const EdgeInsets.fromLTRB(20, 24, 20, 30),
                decoration: const BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [Color(0xFFE8F5E9), Color(0xFFC8E6C9)],
                  ),
                  borderRadius: BorderRadius.only(
                    bottomLeft: Radius.circular(32),
                    bottomRight: Radius.circular(32),
                  ),
                ),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const SizedBox(width: 40),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: AppColors.line),
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(Icons.language_rounded, size: 16, color: AppColors.green),
                              SizedBox(width: 4),
                              Text('EN', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                              Icon(Icons.arrow_drop_down, size: 16),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 15),
                    Center(
                      child: Image.asset(
                        'assets/images/plastic_logo.png',
                        width: 180,
                        height: 180,
                        fit: BoxFit.contain,
                      ),
                    ),
                    const SizedBox(height: 24),
                    const Text(
                      'Welcome!',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.w900,
                        color: AppColors.ink,
                      ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      "Let's collect plastic & make our city cleaner.",
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 14,
                        color: AppColors.muted,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Get Started', style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 4),
                    Text('Choose how you want to continue', style: Theme.of(context).textTheme.bodyMedium),
                    const SizedBox(height: 16),
                    InkWell(
                      onTap: () => Navigator.of(context).pushNamed(AppRoutes.login),
                      borderRadius: BorderRadius.circular(18),
                      child: Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF1F8F3),
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: const Color(0xFFC8E6C9)),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 48,
                              height: 48,
                              decoration: const BoxDecoration(
                                color: AppColors.green,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(Icons.person_rounded, color: Colors.white, size: 26),
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Login to My Account',
                                    style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800),
                                  ),
                                  const SizedBox(height: 2),
                                  const Text(
                                    'Already have an account?\nLogin to continue.',
                                    style: TextStyle(fontSize: 12, color: AppColors.muted),
                                  ),
                                ],
                              ),
                            ),
                            const Icon(Icons.arrow_forward_rounded, color: AppColors.ink),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        const Expanded(child: Divider()),
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 12),
                          child: Text('OR', style: TextStyle(color: Colors.grey.shade600, fontWeight: FontWeight.bold, fontSize: 12)),
                        ),
                        const Expanded(child: Divider()),
                      ],
                    ),
                    const SizedBox(height: 16),
                    InkWell(
                      onTap: () => Navigator.of(context).pushNamed(AppRoutes.partnerSignUp),
                      borderRadius: BorderRadius.circular(18),
                      child: Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFFF8E7),
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: const Color(0xFFFFE0B2)),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 48,
                              height: 48,
                              decoration: const BoxDecoration(
                                color: Color(0xFFFFB300),
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(Icons.person_add_alt_1_rounded, color: Colors.white, size: 26),
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Apply as a Partner',
                                    style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800),
                                  ),
                                  const SizedBox(height: 2),
                                  const Text(
                                    'Join as a collection partner.\nGet approved and start earning.',
                                    style: TextStyle(fontSize: 12, color: AppColors.muted),
                                  ),
                                ],
                              ),
                            ),
                            const Icon(Icons.arrow_forward_rounded, color: AppColors.ink),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),
                    const Center(
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.verified_user_outlined, size: 15, color: AppColors.green),
                          SizedBox(width: 5),
                          Text('Secure • Verified • Eco Friendly', style: TextStyle(fontSize: 12, color: AppColors.muted, fontWeight: FontWeight.w600)),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),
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

class PartnerSignUpScreen extends StatefulWidget {
  const PartnerSignUpScreen({super.key, required this.appState});

  final AppState appState;

  @override
  State<PartnerSignUpScreen> createState() => _PartnerSignUpScreenState();
}

class _PartnerSignUpScreenState extends State<PartnerSignUpScreen> {
  int _step = 1;
  bool _submitting = false;

  final _fullName = TextEditingController();
  final _mobile = TextEditingController();
  final _email = TextEditingController();
  final _dob = TextEditingController();
  String _gender = 'Male';

  // Dynamic Service Areas strictly from Admin Panel
  List<Map<String, dynamic>> _serviceAreas = [];
  bool _loadingAreas = true;
  String? _city;
  String? _area;
  String? _zone;
  final _pincode = TextEditingController();
  final _address = TextEditingController();

  String _vehicleType = 'Electric Auto';
  final _vehicleNumber = TextEditingController();
  final _vehicleModel = TextEditingController();
  final _payloadCapacity = TextEditingController();

  final _aadhaar = TextEditingController();
  final _license = TextEditingController();
  final _password = TextEditingController();
  final _confirmPassword = TextEditingController();
  bool _obscurePassword = true;
  bool _obscureConfirmPassword = true;
  bool _docsVerified = true;

  // Document Uploads (Driver Photo, Government ID, Driving License & RC Book)
  final ImagePicker _picker = ImagePicker();
  String? _photoImageUrl;
  String? _photoImageName;
  bool _uploadingPhoto = false;

  String? _aadhaarImageUrl;
  String? _aadhaarImageName;
  bool _uploadingAadhaar = false;

  String? _licenseImageUrl;
  String? _licenseImageName;
  bool _uploadingLicense = false;

  String? _rcImageUrl;
  String? _rcImageName;
  bool _uploadingRc = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        _loadServiceAreas();
      }
    });
  }

  Future<void> _loadServiceAreas() async {
    setState(() => _loadingAreas = true);
    try {
      final areas = await widget.appState.apiService.fetchServiceAreas();
      if (mounted) {
        setState(() {
          _serviceAreas = areas.where((a) {
            final st = (a['status'] ?? 'Active').toString().toLowerCase();
            return st == 'active';
          }).toList();
          _loadingAreas = false;

          final cities = _availableCities;
          if (cities.isNotEmpty) {
            _city = cities.first;
            final areasForCity = _areasForCity(_city!);
            if (areasForCity.isNotEmpty) {
              _area = areasForCity.first['name']?.toString() ?? '';
              _zone = (areasForCity.first['zoneName'] ?? areasForCity.first['zone'])?.toString() ?? '';
              final pin = areasForCity.first['pincode']?.toString();
              if (pin != null && pin.isNotEmpty) {
                _pincode.text = pin;
              }
            }
          }
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loadingAreas = false);
    }
  }

  List<String> get _availableCities {
    final set = <String>{};
    for (final a in _serviceAreas) {
      final c = a['city']?.toString().trim();
      if (c != null && c.isNotEmpty) set.add(c);
    }
    return set.toList()..sort();
  }

  List<Map<String, dynamic>> _areasForCity(String city) {
    return _serviceAreas.where((a) {
      final c = a['city']?.toString().trim().toLowerCase() ?? '';
      return c == city.trim().toLowerCase();
    }).toList();
  }

  Future<void> _pickAndUploadImage({
    String? docType,
    bool isAadhaar = false,
    required ImageSource source,
  }) async {
    final type = docType ?? (isAadhaar ? 'aadhaar' : 'license');
    try {
      final XFile? file = await _picker.pickImage(
        source: source,
        imageQuality: 85,
        maxWidth: 1600,
      );
      if (file == null) return;

      setState(() {
        if (type == 'photo') {
          _uploadingPhoto = true;
          _photoImageName = file.name;
        } else if (type == 'aadhaar') {
          _uploadingAadhaar = true;
          _aadhaarImageName = file.name;
        } else if (type == 'rc') {
          _uploadingRc = true;
          _rcImageName = file.name;
        } else {
          _uploadingLicense = true;
          _licenseImageName = file.name;
        }
      });

      final bytes = await file.readAsBytes();
      final url = await widget.appState.apiService.uploadImage(
        bytes: bytes,
        filename: file.name,
      );

      if (!mounted) return;
      setState(() {
        if (type == 'photo') {
          _uploadingPhoto = false;
          _photoImageUrl = url;
        } else if (type == 'aadhaar') {
          _uploadingAadhaar = false;
          _aadhaarImageUrl = url;
        } else if (type == 'rc') {
          _uploadingRc = false;
          _rcImageUrl = url;
        } else {
          _uploadingLicense = false;
          _licenseImageUrl = url;
        }
      });

      final docLabel = type == 'photo'
          ? "Driver Photo"
          : type == 'aadhaar'
              ? "Government ID"
              : type == 'rc'
                  ? "Vehicle RC Book"
                  : "Driving License";

      if (url != null) {
        showAppSnackBar(
          context,
          '$docLabel uploaded successfully!',
          icon: Icons.check_circle_rounded,
        );
      } else {
        showAppSnackBar(
          context,
          'Failed to upload $docLabel to server. Please try again.',
          icon: Icons.error_outline_rounded,
        );
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          if (type == 'photo') _uploadingPhoto = false;
          else if (type == 'aadhaar') _uploadingAadhaar = false;
          else if (type == 'rc') _uploadingRc = false;
          else _uploadingLicense = false;
        });
        showAppSnackBar(
          context,
          'Failed to select image: $e',
          icon: Icons.error_outline_rounded,
        );
      }
    }
  }

  void _showImageSourcePicker({String? docType, bool isAadhaar = false, String? title}) {
    final type = docType ?? (isAadhaar ? 'aadhaar' : 'license');
    final heading = title ?? (type == 'photo'
        ? 'Driver Photograph'
        : type == 'aadhaar'
            ? 'Government ID (Aadhaar)'
            : type == 'rc'
                ? 'Vehicle RC Document'
                : 'Driving License');

    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (sheetContext) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Upload $heading',
                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 16),
              ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Color(0xFFE8F5E9),
                  child: Icon(Icons.camera_alt_outlined, color: AppColors.green),
                ),
                title: const Text('Take Photo from Camera'),
                onTap: () {
                  Navigator.pop(sheetContext);
                  _pickAndUploadImage(docType: type, source: ImageSource.camera);
                },
              ),
              ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Color(0xFFE8F5E9),
                  child: Icon(Icons.photo_library_outlined, color: AppColors.green),
                ),
                title: const Text('Choose from Gallery / Files'),
                onTap: () {
                  Navigator.pop(sheetContext);
                  _pickAndUploadImage(docType: type, source: ImageSource.gallery);
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  void dispose() {
    _fullName.dispose();
    _mobile.dispose();
    _email.dispose();
    _dob.dispose();
    _pincode.dispose();
    _address.dispose();
    _vehicleNumber.dispose();
    _vehicleModel.dispose();
    _payloadCapacity.dispose();
    _aadhaar.dispose();
    _license.dispose();
    _password.dispose();
    _confirmPassword.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_fullName.text.trim().isEmpty ||
        _mobile.text.trim().isEmpty ||
        _email.text.trim().isEmpty ||
        _vehicleNumber.text.trim().isEmpty ||
        _aadhaar.text.trim().isEmpty ||
        _license.text.trim().isEmpty ||
        _password.text.trim().isEmpty ||
        _confirmPassword.text.trim().isEmpty) {
      showAppSnackBar(
        context,
        'Please fill in all required personal, vehicle, document, and password details.',
        icon: Icons.warning_amber_rounded,
      );
      return;
    }

    if (_city == null || _city!.isEmpty || _area == null || _area!.isEmpty) {
      showAppSnackBar(
        context,
        'Please select an operational City and Area/Zone from the available service areas.',
        icon: Icons.warning_amber_rounded,
      );
      return;
    }

    if (_password.text.trim().length < 4) {
      showAppSnackBar(
        context,
        'Password must be at least 4 characters long.',
        icon: Icons.warning_amber_rounded,
      );
      return;
    }

    if (_password.text.trim() != _confirmPassword.text.trim()) {
      showAppSnackBar(
        context,
        'Confirm Password does not match Password.',
        icon: Icons.warning_amber_rounded,
      );
      return;
    }

    setState(() => _submitting = true);
    final data = {
      'fullName': _fullName.text.trim(),
      'mobileNumber': _mobile.text.trim(),
      'email': _email.text.trim(),
      'dateOfBirth': _dob.text.trim(),
      'gender': _gender,
      'city': _city ?? '',
      'area': _area ?? '',
      'zone': _zone ?? '',
      'pincode': _pincode.text.trim(),
      'address': _address.text.trim(),
      'vehicleType': _vehicleType,
      'vehicleNumber': _vehicleNumber.text.trim(),
      'vehicleModel': _vehicleModel.text.trim(),
      'payloadCapacity': _payloadCapacity.text.trim(),
      'photoUrl': _photoImageUrl ?? '',
      'aadhaarNumber': _aadhaar.text.trim(),
      'aadhaarUrl': _aadhaarImageUrl ?? '',
      'licenseNumber': _license.text.trim(),
      'licenseUrl': _licenseImageUrl ?? '',
      'rcUrl': _rcImageUrl ?? '',
      'password': _password.text.trim(),
      'status': 'PENDING',
    };

    final result = await widget.appState.submitPartnerApplication(data);
    if (!mounted) return;
    setState(() => _submitting = false);

    if (result == null) {
      showAppSnackBar(
        context,
        'Failed to submit application. Please check backend connection.',
        icon: Icons.error_outline_rounded,
      );
      return;
    }

    final appNum = (result['applicationNumber'] as String? ?? 'PA-48201');
    showAppSnackBar(
      context,
      'Partner application submitted successfully! Reference: $appNum. Verification in progress.',
      icon: Icons.check_circle_rounded,
    );

    Navigator.of(context).pushNamedAndRemoveUntil(
      AppRoutes.welcome,
      (_) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF9FBF9),
      appBar: AppBar(
        title: const Text('Partner Sign Up'),
        centerTitle: true,
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 14),
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.line),
            ),
            child: const Row(
              children: [
                Icon(Icons.language_rounded, size: 16, color: AppColors.green),
                SizedBox(width: 4),
                Text('EN', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                Icon(Icons.arrow_drop_down, size: 16),
              ],
            ),
          ),
        ],
      ),
      body: SafeArea(
        child: Column(
          children: [
            const SizedBox(height: 8),
            Text('Fill in your details to join as a partner', style: Theme.of(context).textTheme.bodyMedium),
            const SizedBox(height: 16),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Row(
                children: [
                  _StepCircle(step: 1, current: _step, label: 'Personal Info'),
                  _StepLine(active: _step >= 2),
                  _StepCircle(step: 2, current: _step, label: 'Vehicle Info'),
                  _StepLine(active: _step >= 3),
                  _StepCircle(step: 3, current: _step, label: 'Documents'),
                  _StepLine(active: _step >= 4),
                  _StepCircle(step: 4, current: _step, label: 'Review'),
                ],
              ),
            ),
            const SizedBox(height: 20),

            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (_step == 1) _buildStep1(),
                    if (_step == 2) _buildStep2(),
                    if (_step == 3) _buildStep3(),
                    if (_step == 4) _buildStep4(),
                  ],
                ),
              ),
            ),

            Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                children: [
                  Row(
                    children: [
                      if (_step > 1)
                        Expanded(
                          child: OutlinedButton(
                            onPressed: () => setState(() => _step--),
                            child: const Text('Back'),
                          ),
                        ),
                      if (_step > 1) const SizedBox(width: 12),
                      Expanded(
                        child: FilledButton(
                          onPressed: _submitting
                              ? null
                              : () {
                                  if (_step < 4) {
                                    setState(() => _step++);
                                  } else {
                                    _submit();
                                  }
                                },
                          child: _submitting
                              ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                              : FittedBox(
                                  fit: BoxFit.scaleDown,
                                  child: Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Text(_step == 4 ? 'Submit Application' : 'Continue'),
                                      const SizedBox(width: 6),
                                      const Icon(Icons.arrow_forward_rounded, size: 18),
                                    ],
                                  ),
                                ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Text('Already have an account? ', style: TextStyle(fontSize: 13)),
                      GestureDetector(
                        onTap: () => Navigator.of(context).pushReplacementNamed(AppRoutes.login),
                        child: const Text(
                          'Login',
                          style: TextStyle(fontSize: 13, color: AppColors.green, fontWeight: FontWeight.bold),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStep1() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Row(
          children: [
            Icon(Icons.person_outline, color: AppColors.green),
            SizedBox(width: 8),
            Text('Personal Information', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          ],
        ),
        const SizedBox(height: 16),
        Row(
          children: [
            Expanded(
              child: TextFormField(
                controller: _fullName,
                decoration: const InputDecoration(labelText: 'Full Name', hintText: 'Enter full name'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: TextFormField(
                controller: _mobile,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(labelText: 'Mobile Number', hintText: '10-digit mobile'),
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),
        TextFormField(
          controller: _email,
          keyboardType: TextInputType.emailAddress,
          decoration: const InputDecoration(labelText: 'Email Address', hintText: 'name@email.com'),
        ),
        const SizedBox(height: 14),
        Row(
          children: [
            Expanded(
              child: TextFormField(
                controller: _dob,
                keyboardType: TextInputType.datetime,
                decoration: InputDecoration(
                  labelText: 'Date of Birth',
                  hintText: 'DD/MM/YYYY',
                  suffixIcon: IconButton(
                    icon: const Icon(Icons.calendar_month_outlined, size: 20, color: AppColors.green),
                    tooltip: 'Choose Date of Birth',
                    onPressed: () async {
                      final now = DateTime.now();
                      final picked = await showDatePicker(
                        context: context,
                        initialDate: DateTime(now.year - 20, 1, 1),
                        firstDate: DateTime(1940),
                        lastDate: DateTime(now.year - 15, 12, 31),
                      );
                      if (picked != null) {
                        final d = picked.day.toString().padLeft(2, '0');
                        final m = picked.month.toString().padLeft(2, '0');
                        final y = picked.year.toString();
                        setState(() {
                          _dob.text = '$d/$m/$y';
                        });
                      }
                    },
                  ),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: DropdownButtonFormField<String>(
                value: _gender,
                isExpanded: true,
                decoration: const InputDecoration(labelText: 'Gender'),
                items: const [
                  DropdownMenuItem(value: 'Male', child: Text('Male')),
                  DropdownMenuItem(value: 'Female', child: Text('Female')),
                  DropdownMenuItem(value: 'Other', child: Text('Other')),
                ],
                onChanged: (v) => setState(() => _gender = v!),
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        const Row(
          children: [
            Icon(Icons.lock_outline_rounded, color: AppColors.green),
            SizedBox(width: 8),
            Text('Account Security', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          ],
        ),
        const SizedBox(height: 16),
        Row(
          children: [
            Expanded(
              child: TextFormField(
                controller: _password,
                obscureText: _obscurePassword,
                decoration: InputDecoration(
                  labelText: 'Password',
                  hintText: 'At least 4 chars',
                  suffixIcon: IconButton(
                    icon: Icon(_obscurePassword ? Icons.visibility_off_outlined : Icons.visibility_outlined, size: 20),
                    onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                  ),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: TextFormField(
                controller: _confirmPassword,
                obscureText: _obscureConfirmPassword,
                decoration: InputDecoration(
                  labelText: 'Confirm Password',
                  hintText: 'Re-enter password',
                  suffixIcon: IconButton(
                    icon: Icon(_obscureConfirmPassword ? Icons.visibility_off_outlined : Icons.visibility_outlined, size: 20),
                    onPressed: () => setState(() => _obscureConfirmPassword = !_obscureConfirmPassword),
                  ),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        const Row(
          children: [
            Icon(Icons.location_on_outlined, color: AppColors.green),
            SizedBox(width: 8),
            Text('Operational Coverage Area (Admin Configured)', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          ],
        ),
        const SizedBox(height: 16),
        if (_loadingAreas)
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 12),
            child: Row(
              children: [
                SizedBox(
                  width: 18,
                  height: 18,
                  child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.green),
                ),
                SizedBox(width: 10),
                Text('Loading operational areas from Admin Panel...',
                    style: TextStyle(fontSize: 13, color: AppColors.muted)),
              ],
            ),
          )
        else if (_availableCities.isEmpty)
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: const Color(0xFFFFF9E6),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: const Color(0xFFFFD566)),
            ),
            child: Row(
              children: [
                const Icon(Icons.info_outline, color: Colors.amber, size: 20),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text('No active service areas configured in Admin Dashboard. Please create service areas in the Admin Panel.',
                      style: TextStyle(fontSize: 12)),
                ),
                TextButton(
                  onPressed: _loadServiceAreas,
                  child: const Text('Retry'),
                ),
              ],
            ),
          )
        else
          Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _city != null && _availableCities.contains(_city) ? _city : null,
                  isExpanded: true,
                  decoration: const InputDecoration(labelText: 'City *'),
                  hint: const Text('Select City'),
                  items: _availableCities.map((city) {
                    return DropdownMenuItem<String>(
                      value: city,
                      child: Text(city),
                    );
                  }).toList(),
                  onChanged: (newCity) {
                    if (newCity == null) return;
                    setState(() {
                      _city = newCity;
                      final areas = _areasForCity(newCity);
                      if (areas.isNotEmpty) {
                        _area = areas.first['name']?.toString() ?? '';
                        _zone = (areas.first['zoneName'] ?? areas.first['zone'])?.toString() ?? '';
                        final pin = areas.first['pincode']?.toString();
                        if (pin != null && pin.isNotEmpty) {
                          _pincode.text = pin;
                        }
                      } else {
                        _area = null;
                        _zone = null;
                      }
                    });
                  },
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _area != null && _areasForCity(_city ?? '').any((a) => a['name'] == _area) ? _area : null,
                  isExpanded: true,
                  decoration: const InputDecoration(labelText: 'Area / Zone *'),
                  hint: const Text('Select Area/Zone'),
                  items: _areasForCity(_city ?? '').map((areaMap) {
                    final areaName = areaMap['name']?.toString() ?? '';
                    final zone = (areaMap['zoneName'] ?? areaMap['zone'] ?? '').toString();
                    final label = zone.isNotEmpty ? '$areaName ($zone)' : areaName;
                    return DropdownMenuItem<String>(
                      value: areaName,
                      child: Text(label, overflow: TextOverflow.ellipsis),
                    );
                  }).toList(),
                  onChanged: (newArea) {
                    if (newArea == null) return;
                    setState(() {
                      _area = newArea;
                      final matched = _areasForCity(_city ?? '').firstWhere(
                        (a) => a['name'] == newArea,
                        orElse: () => {},
                      );
                      if (matched.isNotEmpty) {
                        _zone = (matched['zoneName'] ?? matched['zone'])?.toString() ?? '';
                        final pin = matched['pincode']?.toString();
                        if (pin != null && pin.isNotEmpty) {
                          _pincode.text = pin;
                        }
                      }
                    });
                  },
                ),
              ),
            ],
          ),
        const SizedBox(height: 14),
        TextFormField(
          controller: _pincode,
          keyboardType: TextInputType.number,
          decoration: const InputDecoration(labelText: 'Pincode', hintText: '600040'),
        ),
        const SizedBox(height: 14),
        TextFormField(
          controller: _address,
          maxLines: 2,
          decoration: const InputDecoration(labelText: 'Full Address', hintText: 'Door No, Street, Landmark'),
        ),
      ],
    );
  }

  Widget _buildStep2() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Row(
          children: [
            Icon(Icons.two_wheeler_rounded, color: AppColors.green),
            SizedBox(width: 8),
            Text('Vehicle Information', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          ],
        ),
        const SizedBox(height: 16),
        DropdownButtonFormField<String>(
          value: _vehicleType,
          isExpanded: true,
          decoration: const InputDecoration(labelText: 'Vehicle Type'),
          items: const [
            DropdownMenuItem(value: 'Electric Auto', child: Text('Electric Auto')),
            DropdownMenuItem(value: '3-Wheeler Loader', child: Text('3-Wheeler Loader')),
            DropdownMenuItem(value: 'Mini Truck (Tata Ace)', child: Text('Mini Truck (Tata Ace)')),
            DropdownMenuItem(value: 'Pick-up Van', child: Text('Pick-up Van')),
          ],
          onChanged: (v) => setState(() => _vehicleType = v!),
        ),
        const SizedBox(height: 14),
        TextFormField(
          controller: _vehicleNumber,
          decoration: const InputDecoration(labelText: 'Vehicle Registration Number', hintText: 'TN 09 AB 4521'),
        ),
        const SizedBox(height: 14),
        TextFormField(
          controller: _vehicleModel,
          decoration: const InputDecoration(labelText: 'Vehicle Make & Model', hintText: 'Mahindra Treo Zor'),
        ),
        const SizedBox(height: 14),
        TextFormField(
          controller: _payloadCapacity,
          decoration: const InputDecoration(labelText: 'Payload Capacity', hintText: '500 kg'),
        ),
      ],
    );
  }

  Widget _buildStep3() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Row(
          children: [
            Icon(Icons.badge_outlined, color: AppColors.green),
            SizedBox(width: 8),
            Text('Document Verification & Upload', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          ],
        ),
        const SizedBox(height: 16),
        _buildDocUploadCard(
          title: 'Driver Profile Photograph *',
          subtitle: 'Upload a clear passport-style selfie or photo of your face.',
          imageUrl: _photoImageUrl,
          fileName: _photoImageName,
          isUploading: _uploadingPhoto,
          onTap: () => _showImageSourcePicker(docType: 'photo', title: 'Driver Photo'),
          onClear: () => setState(() {
            _photoImageUrl = null;
            _photoImageName = null;
          }),
        ),
        const SizedBox(height: 18),
        TextFormField(
          controller: _aadhaar,
          keyboardType: TextInputType.number,
          decoration: const InputDecoration(labelText: 'Aadhaar / Government ID Number *', hintText: '4821 9012 3456'),
        ),
        const SizedBox(height: 10),
        _buildDocUploadCard(
          title: 'Government ID Photo (Aadhaar / Voter ID)',
          subtitle: 'Upload a clear front-side photo of your government ID card.',
          imageUrl: _aadhaarImageUrl,
          fileName: _aadhaarImageName,
          isUploading: _uploadingAadhaar,
          onTap: () => _showImageSourcePicker(docType: 'aadhaar', title: 'Government ID (Aadhaar)'),
          onClear: () => setState(() {
            _aadhaarImageUrl = null;
            _aadhaarImageName = null;
          }),
        ),
        const SizedBox(height: 18),
        TextFormField(
          controller: _license,
          decoration: const InputDecoration(labelText: 'Driving Licence Number *', hintText: 'TN-01-2022-0182451'),
        ),
        const SizedBox(height: 10),
        _buildDocUploadCard(
          title: 'Driving Licence Photo',
          subtitle: 'Upload valid commercial / transport driving licence photo.',
          imageUrl: _licenseImageUrl,
          fileName: _licenseImageName,
          isUploading: _uploadingLicense,
          onTap: () => _showImageSourcePicker(docType: 'license', title: 'Driving License'),
          onClear: () => setState(() {
            _licenseImageUrl = null;
            _licenseImageName = null;
          }),
        ),
        const SizedBox(height: 18),
        _buildDocUploadCard(
          title: 'Vehicle Registration Certificate (RC Book)',
          subtitle: 'Upload photo or scan of your vehicle RC certificate.',
          imageUrl: _rcImageUrl,
          fileName: _rcImageName,
          isUploading: _uploadingRc,
          onTap: () => _showImageSourcePicker(docType: 'rc', title: 'Vehicle RC Book'),
          onClear: () => setState(() {
            _rcImageUrl = null;
            _rcImageName = null;
          }),
        ),
        const SizedBox(height: 18),
        SoftCard(
          child: Row(
            children: [
              const Icon(Icons.check_circle_outline_rounded, color: AppColors.green, size: 28),
              const SizedBox(width: 12),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('I certify these documents are authentic', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                    Text('Uploaded images and details match official government records.', style: TextStyle(fontSize: 12, color: AppColors.muted)),
                  ],
                ),
              ),
              Checkbox(
                value: _docsVerified,
                onChanged: (v) => setState(() => _docsVerified = v ?? true),
                activeColor: AppColors.green,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildDocUploadCard({
    required String title,
    required String subtitle,
    required String? imageUrl,
    required String? fileName,
    required bool isUploading,
    required VoidCallback onTap,
    required VoidCallback onClear,
  }) {
    final hasUploaded = imageUrl != null && imageUrl.isNotEmpty;
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: hasUploaded ? const Color(0xFFF0FDF4) : const Color(0xFFF9FAFB),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: hasUploaded ? AppColors.green : const Color(0xFFE5E7EB),
          width: hasUploaded ? 1.5 : 1.0,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                hasUploaded ? Icons.verified_rounded : Icons.cloud_upload_outlined,
                color: hasUploaded ? AppColors.green : AppColors.muted,
                size: 22,
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.bold,
                    color: hasUploaded ? AppColors.greenDark : AppColors.ink,
                  ),
                ),
              ),
              if (hasUploaded)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: AppColors.green.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.check, size: 14, color: AppColors.green),
                      SizedBox(width: 3),
                      Text('Uploaded', style: TextStyle(color: AppColors.green, fontSize: 11, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ),
            ],
          ),
          const SizedBox(height: 4),
          Text(subtitle, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
          const SizedBox(height: 10),
          if (isUploading)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 8),
              child: Row(
                children: [
                  SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.green)),
                  SizedBox(width: 10),
                  Text('Uploading image to server...', style: TextStyle(fontSize: 12, color: AppColors.green)),
                ],
              ),
            )
          else if (hasUploaded)
            Row(
              children: [
                ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: Image.network(
                    imageUrl,
                    width: 50,
                    height: 50,
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => Container(
                      width: 50,
                      height: 50,
                      color: const Color(0xFFE5E7EB),
                      child: const Icon(Icons.image, color: AppColors.muted),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    fileName ?? 'Document image uploaded',
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                TextButton.icon(
                  onPressed: onTap,
                  icon: const Icon(Icons.refresh, size: 16),
                  label: const Text('Change', style: TextStyle(fontSize: 12)),
                ),
                IconButton(
                  onPressed: onClear,
                  icon: const Icon(Icons.close, size: 18, color: AppColors.red),
                  tooltip: 'Remove',
                ),
              ],
            )
          else
            OutlinedButton.icon(
              onPressed: onTap,
              style: OutlinedButton.styleFrom(
                minimumSize: const Size(double.infinity, 42),
                side: const BorderSide(color: AppColors.green),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              ),
              icon: const Icon(Icons.add_a_photo_outlined, size: 18, color: AppColors.green),
              label: const Text('Select / Take Photo', style: TextStyle(color: AppColors.green, fontSize: 13, fontWeight: FontWeight.bold)),
            ),
        ],
      ),
    );
  }

  Widget _buildStep4() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Row(
          children: [
            Icon(Icons.assignment_outlined, color: AppColors.green),
            SizedBox(width: 8),
            Text('Review Your Application', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          ],
        ),
        const SizedBox(height: 16),
        SoftCard(
          child: Column(
            children: [
              _ReviewLine(label: 'Full Name', value: _fullName.text),
              _ReviewLine(label: 'Mobile', value: _mobile.text),
              _ReviewLine(label: 'Email', value: _email.text),
              _ReviewLine(label: 'Date of Birth', value: _dob.text.isNotEmpty ? _dob.text : 'Not provided'),
              _ReviewLine(label: 'City & Zone', value: '$_city, $_area (${_zone ?? ""})'),
              _ReviewLine(label: 'Vehicle', value: '$_vehicleType (${_vehicleNumber.text})'),
              _ReviewLine(label: 'Govt ID / Aadhaar', value: _aadhaarImageUrl != null ? '${_aadhaar.text} (Photo Attached ✓)' : _aadhaar.text),
              _ReviewLine(label: 'Driving License', value: _licenseImageUrl != null ? '${_license.text} (Photo Attached ✓)' : _license.text, last: true),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const EcoBanner(
          icon: Icons.shield_outlined,
          title: 'Verification Info',
          subtitle: 'Your partner application will be submitted for admin verification. Once approved, your account will be activated.',
        ),
      ],
    );
  }
}

class _StepCircle extends StatelessWidget {
  const _StepCircle({required this.step, required this.current, required this.label});
  final int step;
  final int current;
  final String label;

  @override
  Widget build(BuildContext context) {
    final active = current >= step;
    final isCurrent = current == step;
    return Column(
      children: [
        Container(
          width: 26,
          height: 26,
          decoration: BoxDecoration(
            color: active ? AppColors.green : Colors.grey.shade300,
            shape: BoxShape.circle,
          ),
          child: Center(
            child: Text(
              '$step',
              style: TextStyle(
                color: active ? Colors.white : Colors.grey.shade700,
                fontSize: 12,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: TextStyle(
            fontSize: 9,
            fontWeight: isCurrent ? FontWeight.bold : FontWeight.normal,
            color: isCurrent ? AppColors.green : Colors.grey.shade600,
          ),
        ),
      ],
    );
  }
}

class _StepLine extends StatelessWidget {
  const _StepLine({required this.active});
  final bool active;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        height: 2,
        margin: const EdgeInsets.only(bottom: 14),
        color: active ? AppColors.green : Colors.grey.shade300,
      ),
    );
  }
}

class _ReviewLine extends StatelessWidget {
  const _ReviewLine({required this.label, required this.value, this.last = false});
  final String label;
  final String value;
  final bool last;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 6),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(label, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
              Flexible(
                child: Text(
                  value,
                  textAlign: TextAlign.end,
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
        ),
        if (!last) const Divider(height: 8),
      ],
    );
  }
}

class PartnerApplicationStatusScreen extends StatefulWidget {
  const PartnerApplicationStatusScreen({
    super.key,
    required this.appState,
    required this.applicationData,
  });

  final AppState appState;
  final Map<String, dynamic> applicationData;

  @override
  State<PartnerApplicationStatusScreen> createState() =>
      _PartnerApplicationStatusScreenState();
}

class _PartnerApplicationStatusScreenState
    extends State<PartnerApplicationStatusScreen> {
  bool _loading = false;
  late String _status;
  late String _appId;
  late String _appNum;
  Timer? _pollTimer;

  @override
  void initState() {
    super.initState();
    _status = (widget.applicationData['status'] as String? ?? 'PENDING').toUpperCase();
    _appId = (widget.applicationData['id'] as String? ?? '');
    _appNum = (widget.applicationData['applicationNumber'] as String? ?? 'PA-48201');
    if (_status == 'PENDING' && _appId.isNotEmpty) {
      _startPolling();
    }
  }

  void _startPolling() {
    _pollTimer?.cancel();
    _pollTimer = Timer.periodic(const Duration(seconds: 3), (_) => _checkBackendStatus(silent: true));
  }

  Future<void> _checkBackendStatus({bool silent = false}) async {
    if (_appId.isEmpty) return;
    if (!silent) setState(() => _loading = true);
    final newStatus = await widget.appState.checkPartnerApplicationStatus(_appId);
    if (!mounted) return;
    if (!silent) setState(() => _loading = false);
    if (newStatus != null && newStatus != _status) {
      setState(() => _status = newStatus);
      if (newStatus == 'APPROVED') {
        _pollTimer?.cancel();
        showAppSnackBar(context, '🎉 Application APPROVED by Admin Panel!', icon: Icons.check_circle);
      } else if (newStatus == 'REJECTED') {
        _pollTimer?.cancel();
        showAppSnackBar(context, '❌ Application REJECTED by Admin Panel.', icon: Icons.cancel);
      }
    }
  }

  Future<void> _loginToAccount() async {
    _pollTimer?.cancel();
    widget.appState.isLoggedIn = true;
    await widget.appState.fetchPickups();
    if (!mounted) return;
    Navigator.of(context).pushNamedAndRemoveUntil(
      AppRoutes.home,
      (_) => false,
    );
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isApproved = _status == 'APPROVED';
    final isRejected = _status == 'REJECTED';
    final isPending = _status == 'PENDING';

    Color iconColor = const Color(0xFFFFB300);
    Color bgColor = const Color(0xFFFFF8E7);
    IconData statusIcon = Icons.hourglass_top_rounded;
    String titleText = 'Application Pending (PENDING) ⏳';

    if (isApproved) {
      iconColor = AppColors.green;
      bgColor = const Color(0xFFE8F5E9);
      statusIcon = Icons.check_circle_rounded;
      titleText = 'Application Approved! 🎉';
    } else if (isRejected) {
      iconColor = AppColors.red;
      bgColor = const Color(0xFFFFEBEE);
      statusIcon = Icons.cancel_rounded;
      titleText = 'Application Rejected ❌';
    }

    return Scaffold(
      backgroundColor: const Color(0xFFF9FBF9),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              const Spacer(),
              Container(
                width: 90,
                height: 90,
                decoration: BoxDecoration(
                  color: bgColor,
                  shape: BoxShape.circle,
                ),
                child: Icon(statusIcon, color: iconColor, size: 52),
              ),
              const SizedBox(height: 20),
              Text(
                titleText,
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 6),
              Text(
                'Application Reference: $_appNum',
                style: const TextStyle(color: AppColors.green, fontWeight: FontWeight.bold, fontSize: 13),
              ),
              const SizedBox(height: 14),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 10),
                child: Text(
                  isApproved
                      ? 'Congratulations! Your partner registration has been APPROVED by the admin. You can now log in and access your Pickup Partner Dashboard.'
                      : isRejected
                          ? 'Your partner application was REJECTED by the admin team due to verification parameters. Please review your details and re-apply.'
                          : 'Your application has been submitted to the backend server. Once approved by the administrator in the Admin Panel, your account will activate.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: AppColors.muted, fontSize: 13),
                ),
              ),
              const SizedBox(height: 28),

              if (isApproved)
                FilledButton.icon(
                  onPressed: _loginToAccount,
                  icon: const Icon(Icons.login_rounded),
                  label: const Text('Login & Open Partner Dashboard'),
                ),

              if (isRejected)
                FilledButton.icon(
                  onPressed: () => Navigator.of(context).pushReplacementNamed(AppRoutes.partnerSignUp),
                  icon: const Icon(Icons.refresh_rounded),
                  label: const Text('Re-Apply as Partner'),
                ),

              if (isPending) ...[
                FilledButton.icon(
                  onPressed: _loading ? null : () => _checkBackendStatus(silent: false),
                  icon: _loading
                      ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                      : const Icon(Icons.sync_rounded),
                  label: const Text('Check Admin Approval Status'),
                ),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: () => Navigator.of(context).pushNamedAndRemoveUntil(
                    AppRoutes.welcome,
                    (_) => false,
                  ),
                  icon: const Icon(Icons.home_outlined),
                  label: const Text('Return to Home'),
                ),
              ],
              const Spacer(),
            ],
          ),
        ),
      ),
    );
  }
}
