/**
 * AfriSend Remittance Backend Service (Node.js / Express)
 * Powered by Flutterwave v3 API
 * 
 * Install dependencies:
 * npm install express cors dotenv axios flutterwave-node-v3
 */

const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const FLW_SECRET_KEY = process.env.FLW_SECRET_KEY || 'FLWSECK_TEST-xxxxxxxxxxxxxxxxxxxxx-X';
const FLW_PUBLIC_KEY = process.env.FLW_PUBLIC_KEY || 'FLWPUBK_TEST-xxxxxxxxxxxxxxxxxxxxx-X';
const FLW_BASE_URL = 'https://api.flutterwave.com/v3';

// Axios instance with default authorization headers
const flwClient = axios.create({
  baseURL: FLW_BASE_URL,
  headers: {
    Authorization: `Bearer ${FLW_SECRET_KEY}`,
    'Content-Type': 'application/json',
  },
});

// ==========================================
// 1. GET LIVE EXCHANGE RATES
// GET /api/rates?from=USD&to=NGN&amount=100
// ==========================================
app.get('/api/rates', async (req, res) => {
  try {
    const { from = 'USD', to = 'NGN', amount = 1 } = req.query;
    
    const response = await flwClient.get(`/rates?from=${from}&to=${to}&amount=${amount}`);
    
    // Flutterwave returns: { status: 'success', data: { rate, to: { currency, amount } } }
    return res.json({
      success: true,
      data: response.data.data,
    });
  } catch (error) {
    console.error('Rate fetch error:', error.response?.data || error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch exchange rates',
      error: error.response?.data || error.message,
    });
  }
});

// ==========================================
// 2. GET LIST OF SUPPORTED BANKS & MOBILE MONEY
// GET /api/banks?country=NG (NG, GH, KE, UG, RW, etc.)
// ==========================================
app.get('/api/banks', async (req, res) => {
  try {
    const { country = 'NG' } = req.query;
    const response = await flwClient.get(`/banks/${country}`);
    
    return res.json({
      success: true,
      banks: response.data.data,
    });
  } catch (error) {
    console.error('Fetch banks error:', error.response?.data || error.message);
    return res.status(500).json({
      success: false,
      message: `Failed to fetch banks for ${req.query.country}`,
    });
  }
});

// ==========================================
// 3. VALIDATE BENEFICIARY ACCOUNT NUMBER
// POST /api/resolve-account
// Body: { account_number: "0123456789", account_bank: "044" }
// ==========================================
app.post('/api/resolve-account', async (req, res) => {
  try {
    const { account_number, account_bank } = req.body;
    
    const response = await flwClient.post('/accounts/resolve', {
      account_number,
      account_bank, // e.g. "044" for Access Bank Nigeria
    });

    // Returns verified legal account name (e.g. "AMARA OKAFOR")
    return res.json({
      success: true,
      account_name: response.data.data.account_name,
      account_number: response.data.data.account_number,
    });
  } catch (error) {
    console.error('Account validation error:', error.response?.data || error.message);
    return res.status(400).json({
      success: false,
      message: 'Invalid account number or bank code',
    });
  }
});

// ==========================================
// 4. CHARGE SENDER CARD / DEPOSIT FUNDS
// POST /api/charge-card
// ==========================================
app.post('/api/charge-card', async (req, res) => {
  try {
    const {
      card_number,
      cvv,
      expiry_month,
      expiry_year,
      amount,
      currency = 'USD', // QAR or USD
      email,
      fullName,
      tx_ref = 'TXN_' + Date.now(),
    } = req.body;

    // Encrypt card payload using Flutterwave Standard/Direct API
    const payload = {
      card_number: card_number.replace(/\s/g, ''),
      cvv,
      expiry_month,
      expiry_year,
      currency,
      amount,
      email,
      fullname: fullName,
      tx_ref,
      enckey: process.env.FLW_ENCRYPTION_KEY,
    };

    const response = await flwClient.post('/charges?type=card', payload);

    return res.json({
      success: true,
      chargeData: response.data,
      tx_ref,
    });
  } catch (error) {
    console.error('Card charge error:', error.response?.data || error.message);
    return res.status(400).json({
      success: false,
      message: 'Payment collection failed',
    });
  }
});

// ==========================================
// 5. INITIATE INSTANT DISBURSEMENT / PAYOUT
// POST /api/disburse-transfer
// ==========================================
app.post('/api/disburse-transfer', async (req, res) => {
  try {
    const {
      account_bank, // Bank code (e.g. '044' or 'MPS' for M-Pesa)
      account_number, // Recipient bank account or mobile money phone number
      amount, // Amount in recipient currency (e.g. 189477 NGN)
      currency, // 'NGN', 'GHS', 'KES', 'UGX', 'XAF', 'XOF'
      narration = 'AfriSend Remittance Payout',
      reference = 'AFQ_' + Date.now(),
      beneficiary_name,
    } = req.body;

    const payload = {
      account_bank,
      account_number,
      amount: parseFloat(amount),
      currency,
      narration,
      reference,
      callback_url: 'https://your-domain.com/api/webhook/flutterwave',
      meta: {
        sender: 'AfriSend Remit',
        beneficiary_name,
      },
    };

    // Execute instant transfer on Flutterwave network
    const response = await flwClient.post('/transfers', payload);

    return res.json({
      success: true,
      transfer: response.data.data,
      message: 'Transfer initiated successfully',
      reference,
    });
  } catch (error) {
    console.error('Payout error:', error.response?.data || error.message);
    return res.status(500).json({
      success: false,
      message: 'Remittance payout failed',
      error: error.response?.data || error.message,
    });
  }
});

// ==========================================
// 6. REAL-TIME FLUTTERWAVE WEBHOOK
// POST /api/webhook/flutterwave
// ==========================================
app.post('/api/webhook/flutterwave', async (req, res) => {
  const secretHash = process.env.FLW_SECRET_HASH;
  const signature = req.headers['verif-hash'];

  if (!signature || signature !== secretHash) {
    return res.status(401).end();
  }

  const payload = req.body;
  console.log('Webhook Event Received:', payload.event, payload.data?.status);

  // If transfer completed or failed, update database & send push notification
  if (payload.event === 'transfer.completed') {
    const status = payload.data.status; // 'SUCCESSFUL' or 'FAILED'
    const reference = payload.data.reference;
    // TODO: Update transaction in your database to Completed
    console.log(`Transfer ${reference} finished with status: ${status}`);
  }

  return res.status(200).send('Webhook acknowledged');
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 AfriSend Flutterwave Remittance Engine running on port ${PORT}`);
});
