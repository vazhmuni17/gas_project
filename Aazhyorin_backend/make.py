import os, subprocess

java_files = []
for root, dirs, files in os.walk( d:/MyLife/company file/bin2/Aazhyorin_backend/src/main/java):
    for file in files:
        if file.endswith(.java):
            java_files.append(os.path.join(root, file).replace(\\, /))

with open(sources.txt, w, encoding=utf-8) as f:
    for jf in java_files:
        f.write(' + jf + ' + \n)

jars = []
for root, dirs, files in os.walk(C:/Users/vazhm/.m2/repository):
    for file in files:
        if file.endswith(.jar):
            jars.append(os.path.join(root, file).replace(\\, /))

with open(cp.txt, w, encoding=utf-8) as f:
    f.write('-cp  + ;.join(jars) + ')

print(Compiling, len(java_files), Java files...)
javac = C:/Program Files/Java/jdk-25.0.2/bin/javac.exe
target = d:/MyLife/company file/bin2/Aazhyorin_backend/target/classes
res = subprocess.run(' + javac +  @cp.txt -d  + target +  @sources.txt', shell=True)
print(Result:, res.returncode)