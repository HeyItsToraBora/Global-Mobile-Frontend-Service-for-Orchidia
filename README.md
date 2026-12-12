# Global-Mobile-Frontend-Service-for-Orchidia

The Orchidia mobile app, built with Expo (React Native) in plain JavaScript (no TypeScript). One app serves two kinds of user:

- **Residents** (owners, family, tenants) sign in with their email address and a 6-digit code sent by email.
- **Gate guards** sign in with a staff username and password, through the "دخول أمن البوابة" link, and get the guard screen.

The app is in Arabic and right-to-left. RTL turns on the first time the app starts, so reload it once after the first launch.

## Run locally

```bash
cp .env.example .env    # set EXPO_PUBLIC_API_URL and EXPO_PUBLIC_WEB_URL to your computer's LAN IP
npm install
npx expo start          # scan the QR with Expo Go, or press a / i for an emulator
```

To sign in as a resident during development:

1. In the web portal, add a unit and add yourself to it as owner, with your email.
2. Enter that email in the app.
3. With `MAIL_PROVIDER=console`, copy the 6-digit code from the API log line `EMAIL (console)`. With SMTP set up, check your inbox.

## Checks

```bash
npx expo-doctor
npx expo export --platform android   # checks that the app bundles
```

## Layout

```
App.jsx                   RTL setup, safe area, root navigation
src/api.js                API client, secure token storage, token refresh
src/navigation.jsx        switches between sign-in, resident and guard screens
src/strings.js            Arabic strings and error messages
src/ui.jsx                shared components and colours
src/screens/              Email, Code, GuardLogin, Home (live QR pass + my units), Invitations, Dues,
                          GuardHome (gate choice + camera scanner), GuardLookup (manual entry)
```

The guard scanner needs a real phone camera, so it doesn't work in the browser preview. Everything else does.
