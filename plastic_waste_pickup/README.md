# Plastic Waste Pickup Agent

A responsive Flutter UI prototype based on the supplied green recycling-agent designs. It includes the complete agent journey from login to pickup completion, plus schedule, history, earnings, profile, documents, vehicle information, performance, notifications, cancellation, and failed-pickup flows.

## Run

1. Install a current Flutter stable release (Flutter 3.32 or newer).
2. Open this folder in Android Studio or VS Code.
3. Generate SDK-specific platform wrappers once, then run the app:

   ```bash
   flutter create . --platforms=android,ios,web
   flutter pub get
   flutter run
   ```

The `flutter create` command keeps the existing `lib/` application code and fills in wrapper files that depend on your installed Flutter version.

On Windows, you can double-click `setup_flutter.bat` instead. macOS/Linux users can run `./setup_flutter.sh`.

## Demo login

- Mobile: any valid 10-digit number, for example `9876543210`
- Password: any value with at least four characters, for example `1234`
- Mobile `9999999999` demonstrates the “account not verified” state.
- The OTP screen accepts any six digits.

## Included flows

- Splash and authentication check
- Password login, OTP login, sign-up, and forgot password
- Home dashboard and online/offline availability guard
- Today/week/month schedule and pickup details
- Mock map navigation, arrival, QR/manual verification
- Waste details, weight, bag quantity, notes, and photo evidence
- Confirmation, processing, completion, rating, earnings, and points
- Completed/cancelled history and history details
- Profile, personal information, documents, vehicle, performance, earnings, support, and settings
- Notifications, cancellation, and failed/reschedule proof flow

## Integration notes

The project intentionally uses only Flutter SDK widgets, so it has no third-party package setup. Camera/QR scanning, gallery selection, map routing, phone calls, authentication, uploads, and backend data are realistic interactive simulations. Replace the methods in `lib/core/app_state.dart` and the mock actions in the screens with your REST API and preferred native plugins when backend integration begins.
