# AfriSend prototype server

Express proxy to the Flutterwave v3 API, moved here from the old `backend/` folder. **The MVP app does not use it** (it runs on the built-in mock API). Keep it for exploration with Flutterwave **test** keys only.

```bash
cp .env.example .env   # add TEST keys
npm install
npm run dev            # http://localhost:4000
```

To point the app at it: in `mobile/.env` set `EXPO_PUBLIC_API_MODE=http` and `EXPO_PUBLIC_API_URL=http://<your-ip>:4000/api`. Only rates, account lookup and payouts are wired in `mobile/src/services/api/httpApi.ts`.

## Must fix before any real use

1. **No authentication.** Anyone who can reach `/api/disburse-transfer` can trigger payouts. Add user auth (JWT), per-user authorisation and rate limiting.
2. **Raw card data.** `/api/charge-card` receives card number and CVV. That puts the server in full PCI-DSS scope. Use the processor's hosted fields / mobile SDK so the app sends only a token.
3. **Webhook trust.** Verify the `verif-hash` header and make webhook handling idempotent; update the ledger only from verified webhooks.
4. **No ledger or database.** Balances must live in a double-entry ledger with idempotency keys, not in the app.
5. **CORS is open to all origins.** Restrict it.
6. **Placeholder callback URL** (`your-domain.com`) in the payout payload.
7. **Licensing.** Moving customer money from Qatar requires a QCB licence or a licensed partner. Do not run live keys before that.

If the old `backend/.env` contained real keys, rotate them.
