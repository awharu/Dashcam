# NZ Police Detector - Android Native App Build Guide

## Overview
This app is now configured as a native Android application using Capacitor. You can build and install a real APK file on any Android device.

## Features
- ✅ Native Android app (APK file)
- ✅ Camera access for real-time detection
- ✅ Offline capability
- ✅ Background detection support
- ✅ Native notifications
- ✅ Fullscreen mode
- ✅ Landscape orientation optimized

## Building the Android APK

### Option 1: Quick Build (Command Line)
```bash
# Run the build script
./build-android.sh
```

### Option 2: Manual Build Steps
```bash
# 1. Build the web app
npm run build

# 2. Sync with Capacitor
npx cap sync android

# 3. Build APK (requires Android Studio)
cd android
./gradlew assembleDebug
cd ..
```

### Option 3: Using Android Studio
1. Install Android Studio from https://developer.android.com/studio
2. Open Android Studio
3. Click "Open an existing project"
4. Navigate to the `android` folder in this project
5. Wait for Gradle sync to complete
6. Build > Build Bundle(s) / APK(s) > Build APK(s)

## Installing the APK

### Direct Installation
1. The APK file will be located at: `android/app/build/outputs/apk/debug/app-debug.apk`
2. Transfer the APK to your Android device
3. Enable "Install from Unknown Sources" in Android settings
4. Open the APK file to install

### Using ADB (Android Debug Bridge)
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

## Publishing to Google Play Store

### 1. Create a Release Build
```bash
cd android
./gradlew assembleRelease
# or
./gradlew bundleRelease  # for AAB (recommended for Play Store)
```

### 2. Sign the APK
You'll need to create a keystore and sign your APK. Follow Google's guide:
https://developer.android.com/studio/publish/app-signing

### 3. Upload to Play Console
1. Go to https://play.google.com/console
2. Create a new app
3. Upload your signed APK or AAB
4. Fill in app details, screenshots, etc.
5. Submit for review

## Permissions Required
The app will request these permissions on first launch:
- **Camera**: For detecting vehicles in real-time
- **Location** (optional): For geo-tagging detections
- **Storage**: For saving detection recordings

## Troubleshooting

### APK Won't Install
- Enable "Unknown Sources" in Settings > Security
- Check if you have enough storage space
- Uninstall any previous versions first

### Camera Not Working
- Grant camera permission in Settings > Apps > NZ Police Detector > Permissions
- Restart the app after granting permission

### Build Fails
- Ensure you have Android SDK installed
- Check Java version (requires Java 11 or higher)
- Run `npx cap doctor` to check for issues

## Testing on Emulator
1. Open Android Studio
2. Create a Virtual Device (AVD)
3. Run the app: `npx cap run android`

## System Requirements
- Android 5.0 (API 21) or higher
- Camera hardware
- Minimum 2GB RAM recommended
- 50MB storage space

## Support
For issues or questions about the Android app, please ensure:
1. You're running Android 5.0 or higher
2. Camera permissions are granted
3. You have sufficient storage space

## Next Steps
1. Build the APK using one of the methods above
2. Test on a real Android device for best results
3. Consider publishing to Google Play Store for wider distribution

The app is now ready to be built as a native Android application!