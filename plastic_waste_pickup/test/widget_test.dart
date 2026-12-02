import 'package:flutter_test/flutter_test.dart';
import 'package:plastic_waste_pickup_agent/app.dart';
import 'package:plastic_waste_pickup_agent/core/app_state.dart';

void main() {
  testWidgets('opens login after splash', (tester) async {
    await tester.pumpWidget(PlasticWastePickupApp(appState: AppState()));
    expect(find.text('Plastic Waste Pickup'), findsOneWidget);

    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();

    expect(find.text('Welcome Back!'), findsOneWidget);
    expect(find.text('Login'), findsOneWidget);
  });
}
