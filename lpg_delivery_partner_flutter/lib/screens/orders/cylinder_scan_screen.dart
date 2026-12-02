import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';

import '../../core/app_theme.dart';
import '../../state/app_controller.dart';
import '../../widgets/common_widgets.dart';
import 'cylinder_verification_screen.dart';

class CylinderScanScreen extends StatefulWidget {
  const CylinderScanScreen({super.key, required this.orderId});

  final String orderId;

  @override
  State<CylinderScanScreen> createState() => _CylinderScanScreenState();
}

class _CylinderScanScreenState extends State<CylinderScanScreen> {
  final MobileScannerController _scannerController = MobileScannerController(
    detectionSpeed: DetectionSpeed.noDuplicates,
  );
  bool _verifying = false;

  @override
  void dispose() {
    _scannerController.dispose();
    super.dispose();
  }

  Future<void> _onDetect(BarcodeCapture capture) async {
    if (_verifying) return;
    for (final barcode in capture.barcodes) {
      final value = barcode.rawValue?.trim();
      if (value != null && value.isNotEmpty) {
        await _verify(value);
        return;
      }
    }
  }

  Future<void> _verify(String cylinderCode) async {
    if (_verifying || cylinderCode.trim().isEmpty) return;
    final controller = AppScope.of(context);
    setState(() => _verifying = true);
    await _scannerController.stop();

    final updated = await controller.verifyCylinder(
      widget.orderId,
      cylinderCode.trim(),
    );
    if (!mounted) return;
    if (updated == null) {
      setState(() => _verifying = false);
      showAppMessage(
        context,
        controller.errorMessage ?? 'Cylinder verification failed.',
      );
      await _scannerController.start();
      return;
    }
    Navigator.of(context).pushReplacement(
      MaterialPageRoute<void>(
        builder: (_) => CylinderVerificationScreen(orderId: updated.id),
      ),
    );
  }

  Future<void> _enterManually() async {
    final textController = TextEditingController();
    final code = await showDialog<String>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Enter Cylinder ID'),
        content: TextField(
          controller: textController,
          autofocus: true,
          textCapitalization: TextCapitalization.characters,
          decoration: const InputDecoration(
            labelText: 'Cylinder ID / QR value',
            prefixIcon: Icon(Icons.local_gas_station_outlined),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, textController.text.trim()),
            child: const Text('Verify'),
          ),
        ],
      ),
    );
    textController.dispose();
    if (code != null && code.isNotEmpty) await _verify(code);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF11141A),
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(22, 16, 22, 24),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    IconButton(
                      onPressed: () => Navigator.of(context).pop(),
                      icon: const Icon(Icons.arrow_back_rounded, color: Colors.white),
                    ),
                    IconButton(
                      tooltip: 'Toggle flashlight',
                      onPressed: _verifying ? null : _scannerController.toggleTorch,
                      icon: const Icon(Icons.flashlight_on_rounded, color: Colors.white),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                const Text(
                  'Place the cylinder QR code inside the frame',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 19,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'The scanned value is verified by the LPG backend.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Color(0xFFAFB5C0), fontSize: 13),
                ),
                const SizedBox(height: 24),
                Expanded(
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(28),
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        MobileScanner(
                          controller: _scannerController,
                          onDetect: _onDetect,
                        ),
                        Container(
                          margin: const EdgeInsets.all(28),
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(24),
                            border: Border.all(color: AppColors.red, width: 3.5),
                          ),
                        ),
                        if (_verifying)
                          Container(
                            color: Colors.black54,
                            alignment: Alignment.center,
                            child: const Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                CircularProgressIndicator(color: AppColors.red),
                                SizedBox(height: 14),
                                Text(
                                  'Verifying with backend...',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ],
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 18),
                TextButton.icon(
                  onPressed: _verifying ? null : _enterManually,
                  icon: const Icon(Icons.keyboard_outlined, color: Colors.white),
                  label: const Text(
                    'Enter cylinder ID manually',
                    style: TextStyle(color: Colors.white),
                  ),
                ),
              ],
            ),
          ),
        ),
      );
}
