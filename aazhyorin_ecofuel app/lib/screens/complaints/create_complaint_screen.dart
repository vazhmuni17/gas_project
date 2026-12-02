import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_sizes.dart';
import '../../providers/auth_provider.dart';
import '../../services/api_service.dart';
import '../../widgets/app_bar.dart';
import '../../widgets/custom_text_field.dart';
import '../../widgets/primary_button.dart';
import '../../services/app_notification_service.dart';

class CreateComplaintScreen extends StatefulWidget {
  const CreateComplaintScreen({super.key});

  @override
  State<CreateComplaintScreen> createState() => _CreateComplaintScreenState();
}

class _CreateComplaintScreenState extends State<CreateComplaintScreen> {
  final _subjectController = TextEditingController();
  final _detailsController = TextEditingController();
  bool _isSubmitting = false;
  bool _initializedArgs = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_initializedArgs) {
      _initializedArgs = true;
      final args = ModalRoute.of(context)?.settings.arguments;
      if (args is Map) {
        if (args['subject'] != null && _subjectController.text.isEmpty) {
          _subjectController.text = args['subject'].toString();
        }
        if (args['details'] != null && _detailsController.text.isEmpty) {
          _detailsController.text = args['details'].toString();
        }
      }
    }
  }

  @override
  void dispose() {
    _subjectController.dispose();
    _detailsController.dispose();
    super.dispose();
  }

  Future<void> _handleSubmit() async {
    final subject = _subjectController.text.trim();
    final details = _detailsController.text.trim();

    if (subject.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a subject for your complaint.')),
      );
      return;
    }

    setState(() => _isSubmitting = true);

    final user = context.read<AuthProvider>().user;
    final customerId = user?.consumerId ?? user?.id ?? '';
    final customerName = user?.name.isNotEmpty == true ? user!.name : 'Customer';
    final email = user?.email.isNotEmpty == true ? user!.email : 'customer@aazhyorin.com';
    final phone = user?.mobile.isNotEmpty == true ? user!.mobile : '9876543210';
    final ticketNum = 'TKT-${DateTime.now().millisecondsSinceEpoch.toString().substring(5)}';

    try {
      final api = ApiService();
      final response = await api.submitComplaint({
        'ticketNumber': ticketNum,
        'customerId': customerId.isNotEmpty ? customerId : 'CUST-${DateTime.now().millisecondsSinceEpoch}',
        'customerName': customerName,
        'email': email,
        'phone': phone,
        'category': 'General Support',
        'subject': subject,
        'description': details.isNotEmpty ? details : subject,
        'priority': 'MEDIUM',
        'status': 'OPEN',
        'createdAt': DateTime.now().toIso8601String(),
      });

      if (!mounted) return;

      final data = response.data;
      final isSuccess = (response.statusCode == 200 || response.statusCode == 201) &&
          (data is! Map || data['success'] != false);

      if (isSuccess) {
        AppNotificationService.notifyComplaint(
          ticketNumber: ticketNum,
          subject: subject,
        );
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Ticket #$ticketNum created & saved to Admin Dashboard!'),
            backgroundColor: AppColors.primary,
          ),
        );
        Navigator.pop(context, true);
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Backend response: ${data is Map ? data["message"] : "Failed to store ticket"}'),
            backgroundColor: Colors.red,
          ),
        );
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error saving complaint ticket: $e'),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: const CustomAppBar(title: 'Create Complaint'),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSizes.screenPadding),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            CustomTextField(
              label: 'Subject',
              hint: 'Brief description of issue (e.g. Late delivery)',
              controller: _subjectController,
            ),
            const SizedBox(height: AppSizes.lg),
            CustomTextField(
              label: 'Details',
              hint: 'Provide full details about your complaint...',
              controller: _detailsController,
              maxLines: 5,
            ),
            const SizedBox(height: AppSizes.xxl),
            PrimaryButton(
              text: 'Submit Ticket',
              isLoading: _isSubmitting,
              onPressed: _isSubmitting ? null : _handleSubmit,
            ),
          ],
        ),
      ),
    );
  }
}
