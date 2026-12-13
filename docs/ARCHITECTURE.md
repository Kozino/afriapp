# Architecture

## Stack

| Concern | Choice |
|---|---|
| Framework | Expo SDK 58 (React Native 0.88, React 19), New Architecture |
| Language | TypeScript, `strict` |
| Navigation | Expo Router (file-based, typed routes), protected route groups |
| State | Zustand, persisted to AsyncStorage (localStorage on web) |
| Forms & validation | Local state + `src/utils/validation.ts` (Luhn, QID, Qatar mobile, PIN rules) |
| Device APIs | expo-camera, expo-image-picker, expo-local-authentication, expo-print, expo-sharing, expo-clipboard, expo-crypto |
| Quality | ESLint (`eslint-config-expo`), Jest (`jest-expo`), `tsc --noEmit` |
| Builds | EAS Build (`eas.json`: development / preview APK / production AAB) |

## Folder layout (`mobile/`)

```
src/
├── app/                 Routes only. Each file re-exports a screen from features/
│   ├── _layout.tsx      Root stack, auth guards, app lock, dialogs/toasts
│   ├── (auth)/          onboarding, welcome, login, verify-otp, create-account, forgot/reset password
│   ├── (app)/           Everything behind sign-in
│   │   ├── (tabs)/      home, recipients (Send), wallet, activity, profile
│   │   ├── send/        amount → method → review → processing → success
│   │   ├── fund/        amount → card / bank / 3-D Secure → success
│   │   ├── kyc/         intro, documents, scan, success, failed, tiers, upgrade
│   │   ├── settings/    personal info, security, password, devices, linked accounts, language, legal, close account
│   │   ├── rates/       rates + calculator, rate alerts
│   │   ├── support/     help centre, FAQ, new ticket, chat
│   │   └── transactions/[id], beneficiaries/new|[id], notifications, statements, referral, setup-pin
│   ├── legal/[doc].tsx  Public legal documents
│   ├── faq.tsx          Public FAQ
│   └── about-demo.tsx   What is simulated
├── features/<feature>/  Screens and feature-specific logic
├── components/ui/       Design-system components (Screen, AppHeader, Button, TextField, Card, ListRow, Sheet, PinPad, OtpInput…)
├── components/domain/   Shared business components (TransactionRow, PinConfirmSheet)
├── components/feedback/ Cross-platform dialogs and toasts (RN Alert does nothing on web)
├── services/api/        AfriSendApi interface + mockApi (default) + httpApi
├── store/               appStore (Zustand) + seed data for the demo account
├── constants/           corridors, pricing & limits, lists, config
├── i18n/                en (source of truth) + fr, ar, sw, lg, tw; t('key', params)
├── theme/               colours, spacing, radii, type scale, shadows
├── hooks/               biometrics, rate-alert watcher
├── types/models.ts      Domain models (Beneficiary, Transaction, KycState…)
└── utils/               formatting, validation, ids/hashing, rates simulation, clipboard/share
```

## Key rules

- **Screens never talk to the network directly.** They call store actions; store actions call `api` (`services/api`). Swapping `mockApi` for the real backend changes no screens.
- **One source of truth for money rules.** Fees, FX margin, limits and tiers live in `constants/pricing.ts`. The send flow, the Fees page, the AML page and the tiers screen all read from it.
- **IDs in routes, data in the store.** Routes carry IDs (`/transactions/[id]`, `/send?beneficiaryId=`), never whole objects.
- **Every sensitive action needs the PIN** (transfers, unfreeze, close account). The app locks on cold start and after 5 minutes in the background.
- **Secrets are hashed** (SHA-256 + salt) before they are stored on the device. Card numbers are never stored, only the last 4 digits.

## From MVP to production

1. **Backend service** (Node/NestJS or similar) with authentication (JWT + refresh, device binding), PostgreSQL, an immutable ledger, idempotency keys and an audit log.
2. **Implement `httpApi`** against it. Every method in `services/api/types.ts` maps to one endpoint. Set `EXPO_PUBLIC_API_MODE=http` and `EXPO_PUBLIC_API_URL`.
3. **Move state to the server.** Balances, transactions and recipients become server data (React Query or similar); the persisted store keeps only preferences and the session.
4. **Partners:** QCB-licensed payment institution, safeguarding bank, eKYC (document + liveness), sanctions/PEP screening, payout aggregator, SMS/email OTP, push notifications.
5. **Card payments** through the processor's SDK (tokenisation, 3-D Secure), so card data never touches AfriSend servers.
6. **Hardening:** certificate pinning, jailbreak/root detection, secure storage for tokens, crash reporting, analytics with consent.
