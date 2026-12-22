import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { copy } from '@/copy/id';
import { toCsv } from '@/domain/csv';
import { cycleRangeLabel, inRange, type Cycle } from '@/domain/cycle';
import { fullDate } from '@/domain/dates';
import { format } from '@/domain/money';
import { byCategory, byOwner, totals } from '@/domain/report';
import type { Data } from '@/data/queries/DataProvider';
import { byId, ownerOf } from '@/data/queries/select';

export function buildCsv(data: Data, cycle: Cycle | null): string {
  const wallets = byId(data.wallets);
  const categories = byId(data.categories);
  const members = byId(data.members);
  const rows = data.live
    .filter((t) => !cycle || inRange(t.occurred_on, cycle.start, cycle.end))
    .map((t) => [
      t.occurred_on, copy.kind[t.kind], t.status, t.amount, wallets.get(t.wallet_id)?.name,
      t.to_wallet_id ? wallets.get(t.to_wallet_id)?.name : '',
      ownerOf(data, wallets.get(t.wallet_id)?.owner_member_id ?? null).name,
      t.category_id ? categories.get(t.category_id)?.name : '', t.note, members.get(t.created_by)?.display_name, t.source,
    ]);
  return toCsv([...copy.export.columns], rows);
}

async function share(uri: string, mimeType: string) {
  if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
  await Sharing.shareAsync(uri, { mimeType, dialogTitle: copy.common.share });
}

export async function exportCsv(data: Data, cycle: Cycle | null) {
  const file = new File(Paths.cache, `kidut-${cycle ? cycle.end.slice(0, 7) : 'semua'}.csv`);
  file.create({ overwrite: true });
  file.write(buildCsv(data, cycle));
  await share(file.uri, 'text/csv');
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildReportHtml(data: Data, cycle: Cycle): string {
  const categories = byId(data.categories);
  const t = totals(data.transactions, cycle);
  const owners = byOwner(data.transactions, cycle, data.wallets);
  const row = (a: string, b: string, c = '') => `<tr><td>${escape(a)}</td><td class="n">${escape(b)}</td>${c ? `<td class="n">${escape(c)}</td>` : ''}</tr>`;
  const cats = byCategory(data.transactions, cycle, 'keluar')
    .map((c) => row(categories.get(c.category_id)?.name ?? '-', format(c.amount), `${c.percent}%`)).join('');
  const people = Object.entries(owners)
    .map(([id, v]) => row(ownerOf(data, id === 'bersama' ? null : id).name, format(v.out), format(v.in))).join('');
  const l = copy.export;
  return `<!doctype html><meta charset="utf-8"><style>
  body{font-family:sans-serif;margin:32px}h1{font-size:22px;margin:0}p{margin:4px 0 24px}
  h2{font-size:15px;margin:24px 0 8px}table{width:100%;border-collapse:collapse;font-size:13px}
  td,th{border-bottom:1px solid #ccc;padding:6px 0;text-align:left}.n{text-align:right;font-variant-numeric:tabular-nums}
  </style><h1>${escape(cycle.label)}</h1><p>${escape(cycleRangeLabel(cycle))} · ${escape(fullDate(data.today))}</p>
  <table>${row(l.income, format(t.in))}${row(l.expense, format(t.out))}${row(l.rest, format(t.diff))}</table>
  <h2>${l.byCategory}</h2><table>${cats}</table>
  <h2>${l.byOwner}</h2><table><tr><th></th><th class="n">${l.expense}</th><th class="n">${l.income}</th></tr>${people}</table>`;
}

export async function exportPdf(data: Data, cycle: Cycle) {
  const { uri } = await Print.printToFileAsync({ html: buildReportHtml(data, cycle) });
  await share(uri, 'application/pdf');
}
