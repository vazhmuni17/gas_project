@echo off
where flutter >nul 2>nul
if errorlevel 1 (
  echo Flutter was not found. Install Flutter and add it to PATH first.
  exit /b 1
)

echo Generating Flutter platform wrapper files...
flutter create . --platforms=android,ios,web
if errorlevel 1 exit /b 1

echo Downloading project packages...
flutter pub get
if errorlevel 1 exit /b 1

echo.
echo Setup complete. Run: flutter run
