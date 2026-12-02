// ignore_for_file: avoid_web_libraries_in_flutter

import 'dart:async';
import 'dart:html' as html;

Future<String?> pickLocalImagePlatform() async {
  final completer = Completer<String?>();
  final uploadInput = html.FileUploadInputElement()
    ..accept = 'image/png,image/jpeg,image/jpg,image/webp';

  uploadInput.click();

  // Listen for change (file selected)
  uploadInput.onChange.listen((event) {
    final files = uploadInput.files;
    if (files == null || files.isEmpty) {
      if (!completer.isCompleted) completer.complete(null);
      return;
    }

    final file = files[0];
    final reader = html.FileReader();
    reader.readAsDataUrl(file);

    reader.onLoadEnd.listen((event) {
      final rawDataUrl = reader.result;
      if (rawDataUrl is! String) {
        if (!completer.isCompleted) completer.complete(null);
        return;
      }

      // Optimize and downscale using HTML5 Canvas to keep storage compact (~30-60KB)
      final img = html.ImageElement();
      img.src = rawDataUrl;

      img.onLoad.listen((_) {
        try {
          const maxDim = 512;
          var width = img.width ?? maxDim;
          var height = img.height ?? maxDim;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = (height * maxDim / width).round();
              width = maxDim;
            } else {
              width = (width * maxDim / height).round();
              height = maxDim;
            }
          }

          final canvas = html.CanvasElement(width: width, height: height);
          final ctx = canvas.context2D;
          ctx.drawImageScaled(img, 0, 0, width, height);

          final compressedDataUrl = canvas.toDataUrl('image/jpeg', 0.85);
          if (!completer.isCompleted) {
            completer.complete(compressedDataUrl);
          }
        } catch (_) {
          if (!completer.isCompleted) {
            completer.complete(rawDataUrl);
          }
        }
      });

      img.onError.listen((_) {
        if (!completer.isCompleted) {
          completer.complete(rawDataUrl);
        }
      });
    });

    reader.onError.listen((_) {
      if (!completer.isCompleted) completer.complete(null);
    });
  });

  // Handle cancellation when the user dismisses the file dialog
  html.window.addEventListener('focus', (event) {
    Future.delayed(const Duration(milliseconds: 1500), () {
      if (!completer.isCompleted) {
        final files = uploadInput.files;
        if (files == null || files.isEmpty) {
          completer.complete(null);
        }
      }
    });
  });

  return completer.future;
}

