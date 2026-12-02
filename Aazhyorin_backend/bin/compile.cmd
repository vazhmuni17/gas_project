@echo off
set "JAVA_HOME=C:\Users\vazhm\AppData\Local\Programs\Eclipse Adoptium\jdk-17.0.20.8-hotspot"
set "JAVAC=C:\Users\vazhm\AppData\Local\Programs\Eclipse Adoptium\jdk-17.0.20.8-hotspot\bin\javac.exe"
set "BASE=D:\MyLife\company file\AazhyorinCleantech\Aazhyorin_backend"
set "DEST=%BASE%\target\boot-extract\BOOT-INF\classes"
set "LIB=%BASE%\target\boot-extract\BOOT-INF\lib"

echo Writing sources.txt...
dir /b /s "%BASE%\src\main\java\*.java" > "%BASE%\target\sources.txt"

echo Compiling Java sources...
"%JAVAC%" -encoding UTF-8 -cp "%DEST%;%LIB%\*" -processorpath "%LIB%\lombok-1.18.32.jar;%LIB%\*" -d "%DEST%" @"%BASE%\target\sources.txt"
echo Done!
