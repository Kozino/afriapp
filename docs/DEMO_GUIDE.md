# AfriSend MVP: reviewer guide

AfriSend lets Africans living in Qatar send money home to bank accounts, mobile money wallets and cash pickup points. This MVP shows the full customer experience. It is a working prototype: **no real money moves** and nothing leaves the device.

## How to open it

- **Android:** install the APK from the download link we shared, then open AfriSend.
- **iPhone or computer:** open the web demo link in a browser. On a computer it shows in a phone-sized column.

## Two ways in

1. **Demo account (fastest).** On the welcome screen tap **Explore the demo account**. You land on a populated account with balance, recipients and history.
2. **Sign in manually.**

| | |
|---|---|
| Email | `demo@afrisend.app` |
| Password | `Demo@2026` |
| One-time code | `123456` |
| Transaction PIN | `246810` |

You can also create a brand-new account. The code is always `123456`, and you choose your own PIN.

## A 5-minute tour

1. **Home:** balance, live rates, monthly limit, quick send, recent activity.
2. **Send money:** tap a contact under *Quick send*, enter an amount, pick a purpose, **Review transfer**. You will see the fee, the rate guarantee countdown and what the recipient gets. Confirm with the PIN. The balance goes down and the transfer appears in Activity.
3. **Add funds:** *Add Funds* → pick the saved Visa → code `123456`. Or choose bank transfer, then **Simulate bank receipt**.
4. **Receipts:** open any transaction to see progress, cancel (while processing), download a PDF, or report a problem.
5. **Compliance:** Profile → Identity verification / Limits; Settings → Legal & policies (Terms, Privacy, AML/KYC, Fees, Refunds, Complaints).
6. **Security:** Settings → Security: change PIN or password, devices, freeze account.

## Scenarios built into the demo

| Try this | What happens |
|---|---|
| Add a Nigerian bank recipient with an account ending in **0000** | The account-name check fails |
| Send to an account ending in **9999** | The payout partner rejects it and the wallet is refunded |
| Card number **4242 4242 4242 4242**, any future expiry, any CVV | Card accepted |
| Send more than your limit (Tier 1: 2,000 QAR per transfer) | Clear limit message |
| Wrong PIN 5 times on the lock screen | You are signed out |
| Close and reopen the app | It asks for your PIN |

## What is simulated

Balances and payouts, SMS/email codes, exchange rates (realistic values that move slowly), identity checks (auto-approved), and support chat replies.
