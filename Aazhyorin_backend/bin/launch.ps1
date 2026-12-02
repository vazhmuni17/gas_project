$JAR_TOOL = 'C:/Users/vazhm/AppData/Local/Programs/Eclipse Adoptium/jdk-17.0.20.8-hotspot/bin/jar.exe'
$JAVA = 'C:/Users/vazhm/AppData/Local/Programs/Eclipse Adoptium/jdk-17.0.20.8-hotspot/bin/java.exe'
$BASE = $PSScriptRoot
$JAR_FILE = "$BASE/target/aazhyorin-backend-1.0.0-SNAPSHOT.jar"
$CLASSES = "$BASE/target/classes"
$EXTRACT_DIR = "$BASE/target/boot-extract"

Write-Host "=== Aazhyorin Backend - Extract & Launch ==="

# Step 1: Extract Spring Boot fat JAR
if (-Not (Test-Path "$EXTRACT_DIR/BOOT-INF/lib")) {
    Write-Host "Extracting JAR contents to $EXTRACT_DIR ..."
    New-Item -ItemType Directory -Force -Path $EXTRACT_DIR | Out-Null
    Set-Location $EXTRACT_DIR
    & $JAR_TOOL xf $JAR_FILE
    Set-Location $BASE
    Write-Host "Extraction done."
} else {
    Write-Host "Spring libs already extracted at $EXTRACT_DIR"
}

$DEST_CLASSES = "$EXTRACT_DIR/BOOT-INF/classes"
$CLASSES = "$BASE/target/classes"
$JAVAC = 'C:/Users/vazhm/AppData/Local/Programs/Eclipse Adoptium/jdk-17.0.20.8-hotspot/bin/javac.exe'

$LIB_DIR = "$EXTRACT_DIR/BOOT-INF/lib"
$libs = Get-ChildItem "$LIB_DIR/*.jar" | ForEach-Object { $_.FullName }
$cp = "$DEST_CLASSES;" + ($libs -join ';')

Write-Host "Writing sources.txt..."
$sourcesFile = "$BASE/target/sources.txt"
Get-ChildItem -Path "$BASE/src/main/java" -Recurse -Filter "*.java" | ForEach-Object { '"' + $_.FullName + '"' } | Set-Content -Path $sourcesFile

Write-Host "Compiling latest Java source files..."
$lombokJar = Get-ChildItem "$LIB_DIR/lombok*.jar" | Select-Object -ExpandProperty FullName -First 1
$javacCmd = "& `"$JAVAC`" -encoding UTF-8 -cp `"$cp`" -processorpath `"$lombokJar;$cp`" -d `"$CLASSES`" @`"$sourcesFile`""
Invoke-Expression $javacCmd

Copy-Item -Path "$CLASSES/*" -Destination $DEST_CLASSES -Recurse -Force
Write-Host "Compilation & class sync done."

# Step 3: Build classpath from BOOT-INF/lib JARs
$LIB_DIR = "$EXTRACT_DIR/BOOT-INF/lib"
$libs = Get-ChildItem "$LIB_DIR/*.jar" | ForEach-Object { $_.FullName }
Write-Host "Found $($libs.Count) Spring library JARs"

$cp = "$DEST_CLASSES;" + ($libs -join ';')

# Step 4: Launch Spring Boot application
Write-Host ""
Write-Host "Launching Spring Boot backend on port 8082..."
Write-Host "(Press Ctrl+C to stop)"
Write-Host ""

$javaArgs = @("-cp", $cp, "-Dspring.profiles.active=dev", "com.aazhyorin.backend.AazhyorinBackendApplication")
& $JAVA @javaArgs
