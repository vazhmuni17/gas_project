#!/usr/bin/env bash
set -euo pipefail

if ! command -v flutter >/dev/null 2>&1; then
  echo "Flutter was not found. Install Flutter and add it to PATH first."
  exit 1
fi

echo "Generating Flutter platform wrapper files..."
flutter create . --platforms=android,ios,web

echo "Downloading project packages..."
flutter pub get

echo "Setup complete. Run: flutter run"
