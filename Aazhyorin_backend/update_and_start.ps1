# This script properly updates the Spring Boot fat JAR's BOOT-INF/classes directory
# and then starts the backend

$JAVA = 'C:/Program Files/Java/jdk-25.0.2/bin/java.exe'
$JAR_TOOL = 'C:/Program Files/Java/jdk-25.0.2/bin/jar.exe'
$JAR_FILE = 'target/aazhyorin-backend-1.0.0-SNAPSHOT.jar'
$CLASSES = 'target/classes'
$TEMP_DIR = 'target/jar-update-temp'

Write-Host "=== Spring Boot Backend Updater ==="
Write-Host ""

# Clean temp dir
if (Test-Path $TEMP_DIR) { Remove-Item $TEMP_DIR -Recurse -Force }
New-Item -ItemType Directory -Force -Path $TEMP_DIR | Out-Null

# Create BOOT-INF/classes structure for update
$bootInfClasses = "$TEMP_DIR/BOOT-INF/classes"
New-Item -ItemType Directory -Force -Path $bootInfClasses | Out-Null

# Copy all entity/controller/service/repository/config classes into BOOT-INF/classes structure
$srcPackage = "$CLASSES/com/aazhyorin/backend"
$dstPackage = "$bootInfClasses/com/aazhyorin/backend"

Copy-Item -Path "$srcPackage/entity" -Destination "$dstPackage/entity" -Recurse -Force
Copy-Item -Path "$srcPackage/controller" -Destination "$dstPackage/controller" -Recurse -Force
Copy-Item -Path "$srcPackage/service" -Destination "$dstPackage/service" -Recurse -Force
Copy-Item -Path "$srcPackage/repository" -Destination "$dstPackage/repository" -Recurse -Force
Copy-Item -Path "$srcPackage/config" -Destination "$dstPackage/config" -Recurse -Force

Write-Host "Updating JAR with BOOT-INF/classes structure..."
& $JAR_TOOL --update --file=$JAR_FILE -C $TEMP_DIR 'BOOT-INF/classes'

Write-Host "JAR update complete!"
Write-Host ""
Write-Host "Starting Spring Boot backend on port 8082..."
& $JAVA -jar $JAR_FILE
