import 'package:flutter_test/flutter_test.dart';
import 'package:aazhyorin_ecofuel/app/app.dart';

void main() {
  testWidgets('App smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const AazhyorinEcoFuelApp());
    expect(find.byType(AazhyorinEcoFuelApp), findsOneWidget);
  });
}
