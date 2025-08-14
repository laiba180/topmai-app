@echo off
echo Building Ionic app...
ionic build --prod

echo Syncing Capacitor with Android...
npx cap sync android

echo Copying assets to Android...
npx cap copy android

echo Opening Android project in Android Studio...
start /wait npx cap open android

echo Android Studio should now be open. Press any key to exit.
pause
