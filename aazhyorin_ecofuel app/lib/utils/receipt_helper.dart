import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

class ReceiptHelper {
  static Future<void> saveAndShareReceipt({
    required BuildContext context,
    required String fileName,
    required String receiptContent,
  }) async {
    bool savedToDownloads = false;
    String savedPath = '';

    try {
      if (Platform.isAndroid) {
        // Try saving directly to Android Public Downloads folder
        final downloadsDir = Directory('/storage/emulated/0/Download');
        if (await downloadsDir.exists()) {
          final file = File('${downloadsDir.path}/$fileName');
          await file.writeAsString(receiptContent);
          savedToDownloads = true;
          savedPath = file.path;
        }
      }
    } catch (e) {
      debugPrint('Error saving to public downloads: $e');
    }

    // Always copy to clipboard as backup
    await Clipboard.setData(ClipboardData(text: receiptContent));

    if (!context.mounted) return;

    if (savedToDownloads) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Receipt downloaded & saved to Downloads folder!\n($savedPath)'),
          backgroundColor: const Color(0xFF1B5E20), // Forest Green
          duration: const Duration(seconds: 4),
          action: SnackBarAction(
            label: 'OK',
            textColor: Colors.white,
            onPressed: () {},
          ),
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Receipt for $fileName copied to clipboard!'),
          backgroundColor: const Color(0xFF1B5E20),
          duration: const Duration(seconds: 3),
        ),
      );
    }
  }
}
