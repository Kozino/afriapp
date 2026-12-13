# Building and sharing the MVP

Reviewers usually want a link. There are two options, and you can send both.

## 1. Android APK download link (EAS Build)

You need a free Expo account (https://expo.dev/signup).

```bash
cd mobile
npm install
npx eas-cli@latest login
npx eas-cli@latest build:configure        # first time only, links the project
npm run build:apk                          # = eas build -p android --profile preview
```

When the build finishes (about 10–20 minutes), EAS prints a page URL with a **download link and QR code** for the `.apk`. Send that link. Reviewers open it on an Android phone and install. They may need to allow "Install unknown apps" for their browser.

For iPhone testers, EAS can create an internal build too, but it needs an Apple Developer account ($99/year) and each device must be registered. For iPhone reviewers, the web link below is simpler.

## 2. Web demo link

```bash
cd mobile
npm run export:web        # creates mobile/dist
```

Upload the `dist` folder to any static host (Netlify Drop, Vercel, GitHub Pages, Firebase Hosting). Single-page fallback: route unknown paths to `index.html` (Netlify: add a `_redirects` file containing `/* /index.html 200`).

Notes for the web version:
- Biometrics and the in-app ID scanner are mobile-only. On the web, ID photos are chosen from files.
- Data is stored in the browser, per reviewer. Clearing site data resets the demo.

## Quick preview with Expo Go

`npm start` and scan the QR code with the Expo Go app (iOS and Android). This is good for internal checks. For external reviewers, use the APK or web link: they don't need your computer to be running.
