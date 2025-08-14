#!/bin/bash

# Build script for creating Android APK

echo "🚀 Building NZ Police Detector Android App..."

# Step 1: Build the web app
echo "📦 Building web app..."
npm run build

# Step 2: Copy web assets to Capacitor
echo "📱 Syncing with Capacitor..."
npx cap sync android

# Step 3: Update Capacitor plugins
echo "🔧 Updating Capacitor plugins..."
npx cap update android

# Step 4: Open Android Studio (if available) or build APK
echo "🏗️ Building Android APK..."
cd android

# Check if Android SDK is available
if command -v gradle &> /dev/null; then
    echo "Building APK with Gradle..."
    ./gradlew assembleDebug
    echo "✅ APK built successfully!"
    echo "📍 APK location: android/app/build/outputs/apk/debug/app-debug.apk"
else
    echo "⚠️ Android SDK not found. To build the APK:"
    echo "1. Install Android Studio"
    echo "2. Open the 'android' folder in Android Studio"
    echo "3. Build > Build APK"
    echo ""
    echo "Or use Capacitor's build service:"
    echo "npx cap open android"
fi

cd ..
echo "✨ Build process complete!"