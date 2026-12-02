# Plastic Waste Pickup Agent — logo update

- Launcher icon now uses `assets/images/logo.png` on Android, iOS, web, macOS and Windows.
- Android icons updated in all five `mipmap-*` densities.
- Existing login, order and backend functionality has not been changed.
- The LPG startup splash now displays the Aazhyvorin brand logo; the Plastic Waste app's existing logo splash was kept.
- Flutter SDK was not available in the editing environment; run these verification commands on your machine:

```powershell
flutter pub get
flutter analyze
flutter run
flutter build apk --release
```

If an old installed launcher icon remains visible, uninstall the previous test version and reinstall the freshly built APK. The Android launcher sometimes caches app icons.
