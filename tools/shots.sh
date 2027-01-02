set -x
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb install -r android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w io.github.rafidavidneville.zmanimwidgets.test/androidx.test.runner.AndroidJUnitRunner | tee out.txt
mkdir -p shots; cp out.txt shots/
adb pull /sdcard/Android/data/io.github.rafidavidneville.zmanimwidgets/files/shots shots/ || adb shell "run-as io.github.rafidavidneville.zmanimwidgets ls -R" > shots/ls.txt
