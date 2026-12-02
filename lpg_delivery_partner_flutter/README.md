# LPG Delivery Partner — Live Backend Flutter App

This project contains no sample orders, fake profile values, simulated QR
success, fabricated earnings, or hardcoded notification cards. Every business
value shown in the app is loaded from the Spring Boot backend.

## Live features

- JWT login through `POST /api/v1/auth/login`
- Admin approval check through
  `GET /api/v1/partner-applications/by-mobile/{mobile}`
- Secure access-token storage
- Driver-filtered LPG orders
- Backend-confirmed accept, status, reached, cylinder verification, issue, and
  delivery-completion actions
- Dashboard/order counts calculated from the latest backend response
- Profile loaded from `/auth/me` and the approved partner application
- Real camera QR scanning with manual cylinder-ID fallback
- Live Google Maps handoff using backend coordinates/address
- Real phone dialer handoff
- Pull-to-refresh, loading, empty, offline, and backend-error states
- Notifications loaded from an optional notification endpoint or generated
  from the current backend order statuses
- Earnings calculated only from `driverEarning`, `deliveryEarning`,
  `partnerEarning`, or `commissionAmount` returned by completed orders

## Backend URL

The app uses these development defaults:

- Android emulator: `http://10.0.2.2:8080/api/v1`
- Flutter Web, iOS simulator, Windows, macOS, Linux:
  `http://localhost:8080/api/v1`

For a physical phone, VPS, or production server, pass the API URL at runtime:

```bash
flutter run --dart-define=API_BASE_URL=http://192.168.1.20:8080/api/v1
```

Production example:

```bash
flutter run --dart-define=API_BASE_URL=https://api.yourdomain.com/api/v1
```

The URL must include `/api/v1` and must not end with a slash.

## Run

```bash
flutter doctor
flutter clean
flutter pub get
flutter run
```

Start the Spring Boot backend on port `8080` before opening the app.

## Build release APK

```bash
flutter clean
flutter pub get
flutter build apk --release \
  --dart-define=API_BASE_URL=https://api.yourdomain.com/api/v1 \
  --obfuscate \
  --split-debug-info=build/symbols
```

Output:

```text
build/app/outputs/flutter-apk/app-release.apk
```

## Partner API contract used by the app

| App action | Method and endpoint |
|---|---|
| Login | `POST /api/v1/auth/login` |
| Current account | `GET /api/v1/auth/me` |
| Approval check | `GET /api/v1/partner-applications/by-mobile/{mobile}` |
| Submit application | `POST /api/v1/partner-applications` |
| Assigned orders | `GET /api/v1/partner/lpg/orders?driverId={id}` |
| Order detail | `GET /api/v1/partner/lpg/orders/{databaseId}` |
| Accept order | `PUT /api/v1/partner/lpg/orders/{databaseId}/accept` |
| Update stage | `PUT /api/v1/partner/lpg/orders/{databaseId}/status` |
| Verify cylinder | `POST /api/v1/partner/lpg/orders/{databaseId}/verify-cylinder` |
| Complete delivery | `POST /api/v1/partner/lpg/orders/{databaseId}/complete` |
| Notifications (optional) | `GET /api/v1/partner/lpg/notifications?driverId={id}` |

All protected requests include:

```text
Authorization: Bearer <accessToken>
Content-Type: application/json
```

The app deliberately uses the entity `id` (database UUID) in mutation URLs and
uses `bookingNumber` only for display.

## Important backend data fields

Order responses should return:

```json
{
  "id": "database-uuid",
  "bookingNumber": "LPG-1001",
  "assignedDriverId": "driver-id",
  "customerName": "Customer name",
  "mobileNumber": "9000000000",
  "deliveryAddress": "Delivery address",
  "deliveryCity": "City",
  "deliveryTimeSlot": "10:00 AM - 12:00 PM",
  "cylinderSize": "14.2 kg",
  "quantity": 1,
  "amount": 1050,
  "status": "ASSIGNED",
  "refillStage": "Delivery Assigned",
  "paymentMode": "CASH",
  "paymentStatus": "PENDING",
  "driverEarning": 250,
  "createdAt": "2026-10-12T10:00:00",
  "updatedAt": "2026-10-12T10:15:00"
}
```

If the backend does not return an earning field, the app correctly displays
`₹0` instead of inventing an amount.

## Production notes

- Use HTTPS in production.
- Configure a private release keystore; the included Android project still uses
  debug signing until your release key is added.
- Restrict backend CORS origins before production deployment.
- Validate the scanned cylinder code in the backend, not only in Flutter.
- The included Android cleartext setting exists for local HTTP testing. Disable
  it after switching to HTTPS.
