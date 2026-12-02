@echo off
echo ===================================================
echo  Opening Windows Firewall for EcoFuel Backend Port 8082
echo  (Run as Administrator required)
echo ===================================================
echo.

:: Add inbound firewall rule for port 8082 (TCP)
netsh advfirewall firewall add rule name="EcoFuel Backend 8082" dir=in action=allow protocol=TCP localport=8082

if %ERRORLEVEL% EQU 0 (
    echo.
    echo [SUCCESS] Firewall rule added! Port 8082 is now open.
    echo Your Android phone on the same Wi-Fi can now connect to:
    echo   http://10.151.206.117:8082
) else (
    echo.
    echo [ERROR] Failed to add firewall rule. Make sure you run this as Administrator.
)

echo.
pause
