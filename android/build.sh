#!/bin/sh
# Builds Kakeibo-Kompass.apk from ../Kakeibo-Kompass.html (Ubuntu packages: aapt dalvik-exchange zipalign apksigner android-sdk-platform-23)
set -e
cd "$(dirname "$0")"; AJ=/usr/lib/android-sdk/platforms/android-23/android.jar; W=$(mktemp -d)
mkdir -p $W/assets $W/gen $W/classes; cp ../Kakeibo-Kompass.html $W/assets/index.html
aapt package -f -m -J $W/gen -M AndroidManifest.xml -S res -I $AJ
javac -source 8 -target 8 -nowarn -bootclasspath $AJ -d $W/classes src/de/kakeibo/kompass/Main.java $(find $W/gen -name R.java)
dalvik-exchange --dex --output=$W/classes.dex $W/classes
aapt package -f -M AndroidManifest.xml -S res -A $W/assets -I $AJ -F $W/unsigned.apk
(cd $W && aapt add unsigned.apk classes.dex)
zipalign -f 4 $W/unsigned.apk $W/aligned.apk
apksigner sign --ks ../.signing/kakeibo.keystore --ks-pass file:../.signing/password.txt --min-sdk-version 10 --out ../Kakeibo-Kompass.apk $W/aligned.apk
echo "built ../Kakeibo-Kompass.apk (raise versionCode in AndroidManifest.xml for updates)"
