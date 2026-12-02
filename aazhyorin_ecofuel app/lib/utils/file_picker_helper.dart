library;

/// Cross-platform file picker helper.
/// On Web  → uses package:web + dart:js_interop (native OS file browser).
/// On Other → stub returning null (wire to file_picker package when available).
export 'file_picker_stub.dart'
    if (dart.library.html) 'file_picker_web.dart';
