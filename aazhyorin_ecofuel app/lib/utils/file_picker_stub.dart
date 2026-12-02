// Stub for non-web platforms (Android, iOS, Windows, macOS, Linux).
// To enable native file picking on mobile/desktop, replace this with
// the file_picker package: https://pub.dev/packages/file_picker

import 'dart:async';

/// Stub — returns null on non-web platforms.
/// Replace with `FilePicker.platform.pickFiles()` when online to install the package.
Future<String?> pickFileFromDevice({String accept = '.pdf,.jpg,.jpeg,.png'}) async {
  return null;
}
