$JAVAC = 'C:/Users/vazhm/AppData/Local/Programs/Eclipse Adoptium/jdk-17.0.20.8-hotspot/bin/javac.exe'
$BASE = $PSScriptRoot
$DEST_CLASSES = "$BASE/target/boot-extract/BOOT-INF/classes"
$LIB_DIR = "$BASE/target/boot-extract/BOOT-INF/lib"

$libs = Get-ChildItem "$LIB_DIR/*.jar" | ForEach-Object { $_.FullName }
$cp = "$DEST_CLASSES;" + ($libs -join ';')

$lombokJar = Get-ChildItem "$LIB_DIR/lombok*.jar" | Select-Object -ExpandProperty FullName -First 1

Write-Host "Compiling all java files together..."
$sourcesFile = "$BASE/target/sources.txt"
Get-ChildItem -Path "$BASE/src/main/java" -Recurse -Filter "*.java" | Select-Object -ExpandProperty FullName | Set-Content -Path $sourcesFile

$cmdArgs = @("-encoding", "UTF-8", "-cp", $cp, "-processorpath", "$lombokJar;$cp", "-d", $DEST_CLASSES, "@$sourcesFile")
& $JAVAC $cmdArgs
Write-Host "Done!"