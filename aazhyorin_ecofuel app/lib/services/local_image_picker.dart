import 'local_image_picker_stub.dart'
    if (dart.library.html) 'local_image_picker_web.dart'
    as platform_picker;

class LocalImagePicker {
  LocalImagePicker._();

  /// Prompts the user to pick an image from their local device.
  /// Returns a data URL (`data:image/jpeg;base64,...`) or URL, or `null` if cancelled.
  static Future<String?> pickImage() async {
    return platform_picker.pickLocalImagePlatform();
  }
}

