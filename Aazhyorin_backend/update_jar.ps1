$jar = 'C:/Program Files/Java/jdk-25.0.2/bin/jar.exe'
$jarFile = 'target/aazhyorin-backend-1.0.0-SNAPSHOT.jar'
$classesDir = 'target/classes'

Write-Host "Updating JAR with latest compiled classes..."

& $jar --update --file=$jarFile -C $classesDir 'com/aazhyorin/backend/entity'
Write-Host "Updated: entity classes"

& $jar --update --file=$jarFile -C $classesDir 'com/aazhyorin/backend/controller/ServiceAreaController.class'
Write-Host "Updated: ServiceAreaController"

& $jar --update --file=$jarFile -C $classesDir 'com/aazhyorin/backend/service/ServiceAreaService.class'
Write-Host "Updated: ServiceAreaService"

& $jar --update --file=$jarFile -C $classesDir 'com/aazhyorin/backend/repository/ServiceAreaRepository.class'
Write-Host "Updated: ServiceAreaRepository"

& $jar --update --file=$jarFile -C $classesDir 'com/aazhyorin/backend/config'
Write-Host "Updated: config classes"

Write-Host "JAR update complete! Starting backend..."
& 'C:/Program Files/Java/jdk-25.0.2/bin/java.exe' -jar $jarFile
