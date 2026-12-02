import 'dart:async';
import 'dart:js_interop';
// ignore: depend_on_referenced_packages
import 'package:web/web.dart' as web;

/// Opens the native OS file browser using the package:web API.
/// Returns the selected file name, or null if the user cancels.
Future<String?> pickFileFromDevice({String accept = '.pdf,.jpg,.jpeg,.png'}) async {
  final completer = Completer<String?>();

  final input = web.HTMLInputElement()
    ..type = 'file'
    ..accept = accept;

  // Fires when the user selects a file
  input.addEventListener(
    'change',
    (web.Event _) {
      final files = input.files;
      if (files != null && files.length > 0) {
        completer.complete(files.item(0)?.name);
      } else {
        completer.complete(null);
      }
    }.toJS,
  );

  // Fires when user closes the dialog without selecting (window regains focus)
  web.window.addEventListener(
    'focus',
    (web.Event _) {
      Future.delayed(const Duration(milliseconds: 300), () {
        if (!completer.isCompleted) {
          completer.complete(null);
        }
      });
    }.toJS,
  );

  input.click();

  return completer.future;
}
