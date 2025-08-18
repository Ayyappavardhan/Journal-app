@echo off
echo Building APK for Journal App...
echo.
echo Step 1: Checking EAS CLI...
npx eas --version
echo.
echo Step 2: Checking login status...
npx eas whoami
echo.
echo Step 3: Building APK...
echo Choose build type:
echo [1] Preview Build (for testing)
echo [2] Production Build (for release)
echo [3] Clean Build (clears cache)
echo.
set /p choice="Enter your choice (1-3): "

if "%choice%"=="1" (
    echo Building Preview APK...
    npx eas build --platform android --profile preview
) else if "%choice%"=="2" (
    echo Building Production APK...
    npx eas build --platform android --profile production
) else if "%choice%"=="3" (
    echo Building Preview APK with cache cleared...
    npx eas build --platform android --profile preview --clear-cache
) else (
    echo Invalid choice. Building Preview APK by default...
    npx eas build --platform android --profile preview
)

echo.
echo Build completed! Check the EAS dashboard at https://expo.dev for download links.
echo.
pause
