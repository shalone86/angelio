#!/usr/bin/env bash
# Builds the Fire TV app: tv/firetv/build.sh → tv/firetv/out/angelio-firetv.apk
# Needs Java and an Android SDK (ANDROID_HOME) with build-tools 35 and platforms;android-35. No Gradle, no libraries.
# The key that signs it: ANGELIO_KEYSTORE + ANGELIO_KEYPASS, else a throwaway test key (never put a key in the repo). A TV only
# takes an update signed with the same key as before; Amazon's store signs with its own.
set -euo pipefail
cd "$(dirname "$0")"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1); JAR=$(ls -d "$ANDROID_HOME"/platforms/android-*/android.jar | sort -V | tail -1)
rm -rf out/work && mkdir -p out/work/{classes,dex}
"$BT/aapt2" compile --dir res -o out/work/res.zip
"$BT/aapt2" link -o out/work/app.apk -I "$JAR" --manifest AndroidManifest.xml -A assets out/work/res.zip
javac -Xlint:-options -source 11 -target 11 -classpath "$JAR" -d out/work/classes $(find src -name '*.java')
"$BT/d8" --release --min-api 25 --lib "$JAR" --output out/work/dex $(find out/work/classes -name '*.class')
(cd out/work/dex && zip -q ../app.apk classes.dex)
"$BT/zipalign" -f -p 4 out/work/app.apk out/work/aligned.apk
KEY=${ANGELIO_KEYSTORE:-$HOME/.angelio-test.jks}; PASS=${ANGELIO_KEYPASS:-angelio-test}
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass "$PASS" -alias angelio -keyalg RSA -keysize 2048 -validity 10950 -dname "CN=Angelio test" 2>/dev/null
"$BT/apksigner" sign --ks "$KEY" --ks-pass "pass:$PASS" --out out/angelio-firetv.apk out/work/aligned.apk
"$BT/apksigner" verify --min-sdk-version 25 out/angelio-firetv.apk && ls -l out/angelio-firetv.apk
