# AfriSend

Send money from Qatar to 16 African countries by bank transfer, mobile money or cash pickup.

This repository holds the **MVP**: a complete customer app that runs without a backend, so the product can be reviewed (QSTP, partners, investors) before the licensed payment infrastructure exists. No real money moves. Every screen works, and all data stays on the device.

```
afrisend/
├── mobile/            Expo (React Native) app: iOS, Android and web, TypeScript
├── server/            Prototype Express API (Flutterwave v3 proxy). Not used by the MVP
└── docs/
    ├── DEMO_GUIDE.md      For reviewers: how to open the app, logins, what to try
    ├── ARCHITECTURE.md    How the app is built and how the backend plugs in later
    ├── AUDIT.md           What was broken in the previous version and what changed
    └── BUILD_AND_SHARE.md How to produce an APK download link and a web demo link
```

## Quick start

```bash
cd mobile
npm install
npm start          # Expo dev server: scan the QR code with Expo Go, or press w for web
```

Demo login: `demo@afrisend.app` / `Demo@2026`, one-time code `123456`, PIN `246810`.
Or tap **Explore the demo account** on the welcome screen.

## Quality checks

```bash
cd mobile
npm run typecheck   # TypeScript, strict mode
npm run lint        # ESLint (eslint-config-expo)
npm test            # Jest unit tests
npm run export:web  # static web build in mobile/dist
```

## Status

| Area | MVP (this repo) | Needed for launch |
|---|---|---|
| Customer app | Complete, all flows clickable | Final legal copy, translations for new screens |
| Money movement | Simulated on device | Licensed partner + safeguarding bank |
| Identity checks | Photos captured, auto-approved | eKYC provider (document + liveness) |
| OTP / notifications | Fixed demo code | SMS/email provider, push notifications |
| Backend | `server/` prototype only | Authenticated API, database, audit log, AML monitoring |

See `docs/ARCHITECTURE.md` for the path from MVP to production.
