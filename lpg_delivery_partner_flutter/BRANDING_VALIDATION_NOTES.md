# Branding + Form Validation Update (12 Oct 2026)

- Text-free transparent mascot logo: `assets/images/brand_mascot_transparent.png`.
- Flutter splash/auth logo files updated with the same artwork.
- Opaque white-background `assets/images/app_icon.png` ensures compatibility with iOS launchers; `pubspec.yaml` points to it.
- Android, iOS, web, macOS, Windows launcher icon resources regenerated.
- Existing backend/API service code preserved.
- Input validation applied to the applicable sign-in, registration and profile fields.

From the extracted project directory, run:
`flutter clean`
`flutter pub get`
`dart run flutter_launcher_icons`
`flutter analyze`
`flutter run -d edge`

Flutter SDK not installed in the generation environment; please run compile tests locally.
