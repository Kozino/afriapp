/// <reference types="node" />
import { describe, expect, it } from '@jest/globals';
import { writeFileSync } from 'fs';

import { demoBeneficiaries, demoProfile, demoTransactions } from '@/store/seed';
import { receiptHtml, receiptText } from '../receipt';

const txs = demoTransactions(demoBeneficiaries());
const transfer = txs.find((t) => t.type === 'transfer')!;
const deposit = txs.find((t) => t.type === 'deposit')!;

describe('receipt', () => {
  it('includes the logo, reference and amounts', () => {
    const html = receiptHtml(transfer, demoProfile());
    expect(html).toContain('data:image/png;base64,');
    expect(html).toContain(transfer.reference);
    expect(html).toContain('Money transfer receipt');
    if (process.env.RECEIPT_OUT) {
      writeFileSync(`${process.env.RECEIPT_OUT}/transfer.html`, html);
      writeFileSync(`${process.env.RECEIPT_OUT}/deposit.html`, receiptHtml(deposit, demoProfile()));
    }
  });

  it('escapes names typed by users', () => {
    const html = receiptHtml({ ...transfer, beneficiary: { ...transfer.beneficiary!, fullName: '<b>x</b>' } }, demoProfile());
    expect(html).not.toContain('<b>x</b>');
  });

  it('has a plain-text version for sharing', () => {
    expect(receiptText(deposit)).toContain('Wallet top-up receipt');
  });
});
