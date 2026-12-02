$JAVA = 'C:/Program Files/Java/jdk-25.0.2/bin/java.exe'
$JAR = 'target/aazhyorin-backend-1.0.0-SNAPSHOT.jar'
$CLASSES = 'target/classes'

# Extract BOOT-INF/lib jars from the fat JAR to build classpath
$extractDir = 'target/bootlib'
if (-Not (Test-Path $extractDir)) {
    New-Item -ItemType Directory -Force -Path $extractDir | Out-Null
    Write-Host "Extracting Spring Boot libraries from JAR..."
    & 'C:/Program Files/Java/jdk-25.0.2/bin/jar.exe' --extract --file=$JAR
    Move-Item 'BOOT-INF/lib' $extractDir -Force
    Move-Item 'BOOT-INF/classes' 'target/boot-classes' -Force -ErrorAction SilentlyContinue
    Remove-Item 'BOOT-INF' -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item 'META-INF' -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item 'org' -Recurse -Force -ErrorAction SilentlyContinue
}

$libs = Get-ChildItem -Path "$extractDir/lib/*.jar" -ErrorAction SilentlyContinue
if ($null -eq $libs -or $libs.Count -eq 0) {
    $libs = Get-ChildItem -Path "$extractDir/*.jar" -ErrorAction SilentlyContinue
}
if ($null -eq $libs -or $libs.Count -eq 0) {
    $libs = Get-ChildItem -Path "target/boot-extract/BOOT-INF/lib/*.jar" -ErrorAction SilentlyContinue
}

if (Test-Path "target/boot-extract/BOOT-INF/classes") {
    Copy-Item -Path "target/classes/com" -Destination "target/boot-extract/BOOT-INF/classes" -Recurse -Force
}
if (Test-Path "target/boot-classes") {
    Copy-Item -Path "target/classes/com" -Destination "target/boot-classes" -Recurse -Force
}

$cp = ($libs | ForEach-Object { $_.FullName }) -join ';'
$cp = "$CLASSES;$cp"

Write-Host "Starting backend with $($libs.Count) libraries..."
Write-Host "Classpath entry count: $($libs.Count)"

& $JAVA -cp $cp "-Dspring.profiles.active=dev" com.aazhyorin.backend.AazhyorinBackendApplication
