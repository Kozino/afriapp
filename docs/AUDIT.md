# Audit of the previous version and what changed

The previous version (`afrisend2.zip`) was an Expo SDK 51 JavaScript app with 33 screens at the project root and a backend folder mixed into the app.

## Buttons that did not work

| Screen | Problem | Now |
|---|---|---|
| Fund Wallet | "Home", "Account" and "Add New" went to screens that did not exist (crash); "Transfer" did nothing; bell did nothing | Real tab bar; saved and new funding sources; notifications work |
| Login | "Forgot password" had no action | Forgot → code → new password flow |
| Login OTP | Any 6 digits were accepted | Code is checked (demo code `123456`), with resend timer |
| Help & Support | WhatsApp, Call and FAQ items did nothing | Chat with tickets, FAQ accordion with search, complaints |
| Profile | Camera button did nothing; logout had no confirmation | Change photo; confirmed sign-out |
| Scan ID / Verify / KYC success | Help icons and "View detailed report" did nothing; camera never opened | In-app ID scanner (camera, torch, flip) and photo picker; result screens wired |
| KYC | All documents were pre-marked as uploaded | Real capture of ID front/back and selfie before submission |
| Security | Transaction PIN, Change password and Active devices only showed "Opening…" | Full PIN, password and device screens; freeze/unfreeze |
| Settings | Privacy Policy only showed an alert | Legal & policies section with 6 documents |
| Activity | PDF/CSV export only showed "Downloaded" | Statements screen with real PDF and CSV export |
| Recipients / Edit beneficiary | Hard-coded list; edits and delete did nothing | Persistent recipients with add, edit, delete, favourites |
| Dashboard | "Exchange" opened the delivery-method screen | Opens exchange rates and calculator |
| Transfer method | Selection was ignored | Delivery method is part of the send flow |

## Logic bugs fixed

- Sending money never reduced the wallet balance, and there was no balance check.
- Wallet top-ups were only credited if you pressed "Done" on the success screen.
- Live rates were fetched as USD instead of QAR.
- Names, balances, IDs and amounts were hard-coded across screens (for example `12345678`, `AFQ-98234`, "Amara Okafor" as both the user and the recipient).
- `Alert.alert` does nothing on the web, so every confirmation was silently skipped in a browser build.
- The Terms checkbox was pre-ticked (consent must be opt-in).
- Brand leftovers ("Zest Remit") and inconsistent colours across screens.

## Compliance and honesty fixes

- The welcome carousel said **"Regulated by Qatar Central Bank"**, "Trusted by 50,000+ Expats" and "Trusted by 2M+ Users". AfriSend is not licensed yet and has no users, so these claims were removed and replaced with accurate copy ("Designed for QCB compliance", "Built for Africans living in Qatar"). A reviewer could treat the old claims as misrepresentation.
- A persistent **Demo mode** banner and an **About this demo** page make clear that no real money moves.
- Funding bank details are clearly marked as placeholders.

## Added for a fintech MVP

Onboarding · forgot/reset password · OTP verification · transaction PIN with app lock and biometrics · KYC tiers and Tier 2 upgrade (source of funds, proof of address) · purpose of transfer (AML) · rate guarantee countdown · transfer cancellation and refunds · failed-payout handling · transaction tracking timeline · PDF receipts and statements · exchange rates calculator · rate alerts · notifications centre · support chat, tickets, disputes and complaints · Terms, Privacy, AML/KYC, Fees, Refunds, Complaints pages · devices and sessions · account freeze · close account · referral · wallet tab · public FAQ.

## Structure and tooling

- Upgraded to Expo SDK 58, TypeScript strict, Expo Router with typed routes.
- Feature folders, shared design system, central store and API layer (see `ARCHITECTURE.md`).
- Translations split into one file per language; English is the source of truth. Strings added for new screens are in English for now.
- ESLint, Jest tests and an `eas.json` with an APK profile.

## Backend

Moved to `server/` as its own project. The `.env` file in the original zip contained Flutterwave key entries. It was **not** copied; `server/.env.example` replaces it. **If those were real keys, rotate them in the Flutterwave dashboard**, because the zip has been shared. See `server/README.md` for the issues to fix before that server is used.
