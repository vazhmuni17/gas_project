$drivers = Invoke-RestMethod -Uri 'http://localhost:8082/api/v1/driver-vehicles/drivers' -Method Get
$drivers.data | Select-Object id, name, phone, email, status, licenseNumber, activeVehicleId | Format-Table -AutoSize
