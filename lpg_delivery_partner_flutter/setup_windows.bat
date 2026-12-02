@echo off
setlocal
echo Checking Flutter installation...
call flutter doctor
if errorlevel 1 goto :error

echo Generating Android platform files...
call flutter create --platforms=android .
if errorlevel 1 goto :error

echo Installing packages...
call flutter pub get
if errorlevel 1 goto :error

echo.
echo Setup completed.
echo Android emulator: flutter run
echo Physical phone: flutter run --dart-define=API_BASE_URL=http://YOUR_PC_IP:8080/api/v1
goto :end

:error
echo.
echo Setup failed. Review the Flutter Doctor output above.
exit /b 1

:end
endlocal
