import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { config } from '@/constants/config';
import { getCorridor } from '@/constants/corridors';
import { purposeLabel } from '@/constants/lists';
import type { Transaction, UserProfile } from '@/types/models';
import { shareText } from '@/utils/device';
import { formatAmount, formatDateTime, formatRate, maskAccount } from '@/utils/format';
import { PAYOUT_LABEL, STATUS_META } from '@/components/domain/TransactionRow';
import { LOGO_DATA_URI } from './logoDataUri';

/** Plain-text receipt for the share sheet. */
export function receiptText(tx: Transaction): string {
  if (tx.type === 'deposit') {
    return [
      'AfriSend · Wallet top-up receipt',
      `Status: ${STATUS_META[tx.status].label}`,
      `Amount: ${formatAmount(tx.amount)} QAR`,
      `Source: ${tx.fundingLabel ?? '-'}`,
      `Reference: ${tx.reference}`,
      `Date: ${formatDateTime(tx.createdAt)}`,
    ].join('\n');
  }
  const c = getCorridor(tx.beneficiary?.country);
  return [
    'AfriSend · Money transfer receipt',
    `Status: ${STATUS_META[tx.status].label}`,
    `Recipient: ${tx.beneficiary?.fullName}`,
    `Paid to: ${tx.beneficiary?.institution} ${maskAccount(tx.beneficiary?.account)} (${c.country})`,
    `Amount sent: ${formatAmount(tx.amount)} QAR`,
    `Fee: ${formatAmount(tx.fee)} QAR`,
    `Rate: 1 QAR = ${formatRate(tx.rate ?? 0)} ${tx.payoutCurrency}`,
    `Recipient gets: ${formatAmount(tx.payoutAmount ?? 0)} ${tx.payoutCurrency}`,
    `Reference: ${tx.reference}`,
    `Date: ${formatDateTime(tx.createdAt)}`,
  ].join('\n');
}

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);

const STATUS_STYLE: Record<Transaction['status'], { fg: string; bg: string }> = {
  completed: { fg: '#047857', bg: '#D1FAE5' },
  processing: { fg: '#1D4ED8', bg: '#DBEAFE' },
  pending: { fg: '#B45309', bg: '#FEF3C7' },
  failed: { fg: '#BE123C', bg: '#FFE4E6' },
  cancelled: { fg: '#475569', bg: '#F1F5F9' },
};

const field = (label: string, value: string) =>
  `<div class="f"><div class="fl">${label}</div><div class="fv">${escapeHtml(value || '—')}</div></div>`;
const line = (label: string, value: string, cls = '') =>
  `<tr class="${cls}"><td>${label}</td><td class="r">${escapeHtml(value)}</td></tr>`;

/** Branded A4 receipt with the AfriSend logo, used for PDF export and printing. */
export function receiptHtml(tx: Transaction, profile: UserProfile | null): string {
  const isTransfer = tx.type === 'transfer';
  const c = getCorridor(tx.beneficiary?.country);
  const st = STATUS_STYLE[tx.status];
  const title = isTransfer ? 'Money transfer receipt' : 'Wallet top-up receipt';
  const generated = formatDateTime(new Date().toISOString());

  const hero = isTransfer
    ? `<div class="hero">
         <div class="hcol"><div class="hl">You sent</div><div class="ha">${formatAmount(tx.amount)} <span>QAR</span></div></div>
         <div class="arrow">&#8594;</div>
         <div class="hcol right"><div class="hl">${escapeHtml(tx.beneficiary?.fullName.split(' ')[0] ?? 'Recipient')} receives</div><div class="ha green">${formatAmount(tx.payoutAmount ?? 0)} <span>${escapeHtml(tx.payoutCurrency ?? '')}</span></div></div>
       </div>`
    : `<div class="hero"><div class="hcol"><div class="hl">Added to your wallet</div><div class="ha green">${formatAmount(tx.amount)} <span>QAR</span></div></div></div>`;

  const parties = isTransfer
    ? `<div class="grid">
         <div class="box"><div class="bt">Sender</div>
           ${field('Name', profile?.fullName ?? '')}
           ${field('Wallet ID', profile?.walletId ?? '')}
           ${field('Country', 'Qatar')}
         </div>
         <div class="box"><div class="bt">Recipient</div>
           ${field('Name', tx.beneficiary?.fullName ?? '')}
           ${field(tx.beneficiary?.payoutMethod === 'bank' ? 'Bank' : tx.beneficiary?.payoutMethod === 'mobile' ? 'Mobile wallet' : 'Pickup partner', tx.beneficiary?.institution ?? '')}
           ${field('Account', maskAccount(tx.beneficiary?.account))}
           ${field('Country', c.country)}
         </div>
       </div>`
    : `<div class="grid one"><div class="box"><div class="bt">Account holder</div>
         ${field('Name', profile?.fullName ?? '')}
         ${field('Wallet ID', profile?.walletId ?? '')}
         ${field('Funded from', tx.fundingLabel ?? '')}
       </div></div>`;

  const lines = isTransfer
    ? [
        line('Amount sent', `${formatAmount(tx.amount)} QAR`),
        line('Transfer fee', tx.fee ? `${formatAmount(tx.fee)} QAR` : 'Free'),
        line('Exchange rate', `1 QAR = ${formatRate(tx.rate ?? 0)} ${tx.payoutCurrency}`),
        line('Delivery method', tx.beneficiary ? PAYOUT_LABEL[tx.beneficiary.payoutMethod] : ''),
        line('Purpose', purposeLabel(tx.purpose)),
        line('Total paid', `${formatAmount(tx.amount + tx.fee)} QAR`, 'total'),
      ]
    : [
        line('Top-up amount', `${formatAmount(tx.amount)} QAR`),
        line('Card / bank fee', tx.fee ? `${formatAmount(tx.fee)} QAR` : 'Free'),
        line('Total charged', `${formatAmount(tx.amount + tx.fee)} QAR`, 'total'),
      ];

  return `<!doctype html><html><head><meta charset="utf-8"><title>${title} ${escapeHtml(tx.reference)}</title><style>
  @page{size:A4;margin:18mm}
  *{box-sizing:border-box}
  body{margin:0;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;background:#fff;font-size:13px;line-height:1.45}
  .sheet{max-width:640px;margin:0 auto;border:1px solid #E2E8F0;border-radius:18px;overflow:hidden}
  .band{height:8px;background:linear-gradient(90deg,#0B8A5E,#14B8A6 55%,#F97316)}
  .head{display:flex;justify-content:space-between;align-items:center;padding:22px 28px 10px}
  .head img{height:72px}
  .meta{text-align:right}.meta .t{font-size:16px;font-weight:800}.meta .n{color:#64748B;font-size:12px;margin-top:2px}
  .status{display:inline-block;margin-top:8px;padding:4px 12px;border-radius:999px;font-weight:800;font-size:11px;letter-spacing:.4px;text-transform:uppercase;color:${st.fg};background:${st.bg}}
  .hero{display:flex;align-items:center;gap:14px;margin:14px 28px 6px;padding:18px 20px;border-radius:14px;background:#F0FBF6}
  .hcol{flex:1}.hcol.right{text-align:right}
  .hl{color:#64748B;font-size:12px;font-weight:600}
  .ha{font-size:26px;font-weight:800;margin-top:2px}.ha span{font-size:14px;color:#334155}.ha.green{color:#0B8A5E}
  .arrow{width:38px;height:38px;border-radius:50%;background:#F97316;color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800}
  .grid{display:flex;gap:12px;margin:16px 28px 0}.grid.one .box{flex:1}
  .box{flex:1;border:1px solid #E2E8F0;border-radius:12px;padding:12px 14px}
  .bt{font-size:11px;font-weight:800;color:#0B8A5E;text-transform:uppercase;letter-spacing:.6px;margin-bottom:6px}
  .f{display:flex;justify-content:space-between;gap:10px;padding:3px 0}.fl{color:#64748B}.fv{font-weight:600;text-align:right}
  .sec{margin:18px 28px 0;font-size:11px;font-weight:800;color:#0B8A5E;text-transform:uppercase;letter-spacing:.6px}
  table{width:calc(100% - 56px);margin:6px 28px 0;border-collapse:collapse}
  td{padding:9px 0;border-bottom:1px dashed #E2E8F0}td.r{text-align:right;font-weight:600}
  tr.total td{border-bottom:0;border-top:2px solid #0F172A;font-size:15px;font-weight:800;padding-top:12px}
  .ref{display:flex;justify-content:space-between;gap:12px;margin:18px 28px 0;padding:12px 14px;border-radius:12px;background:#F6F8FB}
  .ref div{font-size:12px}.ref b{display:block;font-size:13px;color:#0F172A}
  .perf{margin:22px 0 0;border-top:2px dashed #CBD5E1;position:relative}
  .foot{padding:16px 28px 22px;color:#64748B;font-size:11px;display:flex;justify-content:space-between;gap:16px}
  .foot b{color:#0F172A}
  .demo{margin:0 28px 22px;padding:10px 12px;border-radius:10px;background:#FEF3C7;color:#92400E;font-size:11px}
  </style></head><body><div class="sheet">
    <div class="band"></div>
    <div class="head">
      <img src="${LOGO_DATA_URI}" alt="AfriSend" />
      <div class="meta"><div class="t">${title}</div><div class="n">No. ${escapeHtml(tx.reference)}</div><div class="status">${STATUS_META[tx.status].label}</div></div>
    </div>
    ${hero}
    ${parties}
    <div class="sec">Payment details</div>
    <table>${lines.join('')}</table>
    <div class="ref">
      <div>Reference<b>${escapeHtml(tx.reference)}</b></div>
      <div>Date &amp; time<b>${formatDateTime(tx.createdAt)}</b></div>
      <div>Last update<b>${formatDateTime(tx.updatedAt)}</b></div>
    </div>
    <div class="perf"></div>
    <div class="foot">
      <div><b>AfriSend</b><br/>${escapeHtml(config.company.address)}<br/>${escapeHtml(config.support.email)}</div>
      <div style="text-align:right">Keep this receipt for your records.<br/>Questions? Quote the reference above.<br/>Generated ${generated}</div>
    </div>
    ${config.isDemo ? '<div class="demo">Demo receipt from the AfriSend MVP. No real money was moved.</div>' : ''}
  </div></body></html>`;
}

export async function shareReceipt(tx: Transaction) {
  await shareText(receiptText(tx), 'AfriSend receipt');
}

export async function downloadReceiptPdf(tx: Transaction, profile: UserProfile | null) {
  const html = receiptHtml(tx, profile);
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}
