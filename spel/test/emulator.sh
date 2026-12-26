#!/bin/bash
# Installerar appen i emulatorn, stänger av allt nät och kollar att spelet verkligen startar och går att styra.
set -x; mkdir -p prov
adb install -r Tallinn.apk || exit 1
adb shell cmd connectivity airplane-mode enable; adb shell svc wifi disable; adb shell svc data disable; sleep 3
adb shell ping -c 1 -W 2 8.8.8.8 && echo "VARNING: nätet är på"
adb shell settings put secure immersive_mode_confirmations confirmed; adb logcat -c; adb shell am start -W -n se.tallinn.aventyr/.MainActivity; 
for i in $(seq 1 40); do sleep 3; adb logcat -d -s TallinnSpel:I | grep -q "SPELET ÄR IGÅNG" && break; done
sleep 6; adb exec-out screencap -p > prov/1-start.png
SZ=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); A=${SZ%x*}; B=${SZ#*x}; W=$((A>B?A:B)); H=$((A>B?B:A)); echo "skärm $W x $H"
tap() { adb shell input tap $(($W * $1 / 100)) $(($H * $2 / 100)); }
tap 13 71; sleep 9; adb exec-out screencap -p > prov/2-utseende.png
for i in 1 2 3 4 5 6; do tap 89 88; sleep 7; echo "tryck $i"; adb logcat -d -s TallinnSpel:I | grep -q "KLIVER AV" && break; done
sleep 14; adb exec-out screencap -p > prov/3-hamnen.png
tap 85 25; sleep 4; adb shell input swipe $(($W*15/100)) $(($H*75/100)) $(($W*15/100)) $(($H*48/100)) 12000; adb exec-out screencap -p > prov/4-gatt.png
adb shell input keyevent KEYCODE_BACK; sleep 5; adb exec-out screencap -p > prov/6-paus.png
adb logcat -d -s TallinnSpel:I AndroidRuntime:E > prov/logg.txt; cat prov/logg.txt
grep -q "SPELET ÄR IGÅNG" prov/logg.txt || { echo "Spelet startade inte"; adb logcat -d | tail -300 > prov/hela-loggen.txt; exit 1; }
echo "tryck som behövdes: $i" >> prov/logg.txt; grep -q "KLIVER AV" prov/logg.txt || { echo "Kom inte in i staden"; exit 1; }
! grep -qE "ERROR|FATAL" prov/logg.txt
