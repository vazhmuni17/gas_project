$JAVAC = 'C:/Program Files/RedHat/java-17-openjdk-17.0.20.1.1-1/bin/javac.exe'
$BASE = $PSScriptRoot
$DEST = "$BASE/target/classes"
$m2jars = Get-ChildItem -Path "C:\Users\vazhm\.m2\repository" -Recurse -Filter "*.jar" | ForEach-Object { $_.FullName -replace '\\', '/' }
$cp = "$DEST;" + ($m2jars -join ';')
$lombok = $m2jars | Where-Object { $_ -match "lombok-.*\.jar$" } | Select-Object -First 1

$sources = Get-ChildItem -Path "$BASE/src/main/java" -Recurse -Filter "*.java" | ForEach-Object { '"' + ($_.FullName -replace '\\', '/') + '"' }

$argContent = @(
    "-encoding", "UTF-8",
    "-cp", "`"$cp`"",
    "-processorpath", "`"$lombok;$cp`"",
    "-d", "`"$DEST`""
) + $sources

$argFile = "$BASE/target/javac_args.txt"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($argFile, ($argContent -join "`n"), $utf8NoBom)

Write-Host "Compiling all Java sources via javac..."
& $JAVAC "@$argFile"
if ($LASTEXITCODE -eq 0) {
    Write-Host "Done! Compilation successful."
} else {
    Write-Host "Compilation failed with exit code $LASTEXITCODE"
}
