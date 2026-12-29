# MyLife — Goals & Habits

A working Expo / React Native starter app for tracking recurring goals and habits.

## Included now
- Tajik, Russian and English interface
- Light and dark themes
- Create goals with duration and reminder time
- Daily, weekly and selected-weekday schedules
- Mark today's scheduled goal complete / undo completion
- Local persistence using AsyncStorage
- Local reminders using Expo Notifications
- Home, Calendar, Statistics and Settings tabs
- Archive and delete goals

## Run locally
1. Install Node.js LTS.
2. Install dependencies: `npm install`
3. Start: `npx expo start`
4. Scan the QR code with Expo Go (some notification behavior requires a development/standalone build).

## Build Android APK with EAS
1. Create an Expo account and install EAS CLI: `npm install -g eas-cli`
2. Sign in: `eas login`
3. Configure the project: `eas build:configure`
4. Build an APK: `eas build --platform android --profile preview`

## Build Android APK and iOS IPA from GitHub Actions
1. Link this app to an Expo EAS project with `eas init`.
2. Add a GitHub repository secret named `EXPO_TOKEN` containing an Expo access token.
3. Configure Apple Developer signing credentials and an Ad Hoc provisioning profile for the EAS project. Register the target iPhone's UDID in that profile.
4. Run **Build Android APK and iOS IPA** from the Actions tab. The workflow uploads the APK and IPA as separate downloadable artifacts.

The Android APK uses the `preview` profile. The iOS device IPA uses `preview-ios-device` and cannot be signed without valid Apple credentials and a matching provisioning profile. Simulator builds are not installable on iPhones.

## Important
- Replace `com.mylife.goals` with your own unique bundle/package ID before publishing.
- Google sign-in and cloud sync are not connected in this starter. The app currently works locally/offline. Add Supabase + OAuth credentials before enabling account sync.
- Notification permissions are requested by the app. iOS and Android may apply their own scheduling restrictions.
