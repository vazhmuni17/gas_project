# Compile DataInitializer.java and launch the Spring Boot backend
$JAVA_HOME = 'C:/Program Files/Java/jdk-25.0.2'
$JAVAC = "$JAVA_HOME/bin/javac.exe"
$JAVA = "$JAVA_HOME/bin/java.exe"
$BASE = $PSScriptRoot
$SRC = "$BASE/src/main/java"
$CLASSES = "$BASE/target/classes"
$EXTRACT = "$BASE/target/boot-extract"
$LIB_DIR = "$EXTRACT/BOOT-INF/lib"

Write-Host "=== Aazhyorin Backend - Compile & Launch ==="
Write-Host ""

# Step 1: Build classpath from Spring lib JARs
$libs = Get-ChildItem "$LIB_DIR/*.jar" | ForEach-Object { $_.FullName }
Write-Host "Found $($libs.Count) Spring library JARs"
$cp = $CLASSES + ';' + ($libs -join ';')

# Step 2: Delete stale DataInitializer.class
$staleClass = "$CLASSES/com/aazhyorin/backend/config/DataInitializer.class"
if (Test-Path $staleClass) {
    Remove-Item $staleClass -Force
    Write-Host "Deleted stale DataInitializer.class"
}

# Step 3: Compile DataInitializer.java
$srcFile = "$SRC/com/aazhyorin/backend/config/DataInitializer.java"
Write-Host "Compiling DataInitializer.java..."
$compileArgs = @("-cp", $cp, "-d", $CLASSES, $srcFile)
& $JAVAC @compileArgs

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Compilation failed! Exit code: $LASTEXITCODE"
    exit 1
}
Write-Host "Compilation successful!"

# Step 4: Also copy to boot-extract if it exists
$bootClasses = "$EXTRACT/BOOT-INF/classes/com/aazhyorin/backend/config"
if (Test-Path $bootClasses) {
    Copy-Item "$CLASSES/com/aazhyorin/backend/config/DataInitializer.class" $bootClasses -Force
    Write-Host "Copied to boot-extract too."
}

# Step 5: Launch using boot-extract classpath (avoids corrupted fat JAR)
$DEST_CLASSES = "$EXTRACT/BOOT-INF/classes"
$cp2 = $DEST_CLASSES + ';' + ($libs -join ';')

Write-Host ""
Write-Host "Starting Spring Boot backend on port 8082..."
Write-Host "(Press Ctrl+C to stop)"
Write-Host ""

$javaArgs = @("-cp", $cp2, "-Dspring.profiles.active=dev", "com.aazhyorin.backend.AazhyorinBackendApplication")
& $JAVA @javaArgs
