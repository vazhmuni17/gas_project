import 'dart:html' as html;

void updateWebUrl(String route) {
  try {
    final clean = route.startsWith('/') ? route : '/$route';
    html.window.history.replaceState(null, '', '#$clean');
  } catch (_) {}
}
