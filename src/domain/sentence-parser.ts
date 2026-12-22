import { guessCategory, type CategoryLike, type HintLike } from './category-guess';
import { parse } from './money';
import { normalize } from './text';

export interface SentenceWallet { id: string; name: string; provider: string | null; owner_member_id: string | null }

export interface SentenceContext {
  memberId: string;
  defaultWallet: { keluar: string | null; masuk: string | null };
  wallets: SentenceWallet[];
  categories: CategoryLike[];
  hints: HintLike[];
}

export interface ParsedSentence {
  kind: 'keluar' | 'masuk';
  amount: number | null;
  walletId: string | null;
  categoryId: string | null;
  note: string;
}

const AMOUNT = /(?:rp\.?\s*)?(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta)?(?![\p{L}\p{N}])/giu;
const INCOME_WORDS = ['gaji', 'dapat', 'terima', 'diterima', 'masuk'];
const PROVIDER_WORDS: Record<string, string[]> = {
  bsi: ['bsi'], jago: ['bank jago', 'jago'], gopay: ['gopay'], dana: ['dana'], shopeepay: ['shopeepay', 'spay'],
};

/** "makan siang 45rb gopay" → isian layar Tambah (E16). */
export function parseSentence(sentence: string, ctx: SentenceContext): ParsedSentence {
  let rest = ` ${normalize(sentence)} `;

  // nominal: yang berakhiran/berawalan Rp, atau bilangan ≥ 1.000; "10 kg" bukan uang
  let amount: number | null = null;
  for (const m of rest.matchAll(AMOUNT)) {
    const value = parse(`${m[1]}${m[2] ?? ''}`);
    if (value === null || (!m[2] && !/^rp/i.test(m[0]) && value < 1000)) continue;
    amount = value;
    rest = rest.replace(m[0], ' ');
    break;
  }

  // dompet: nama lengkap dulu, lalu penyedia (utamakan milik sendiri)
  const mine = [...ctx.wallets].sort((a, b) => Number(b.owner_member_id === ctx.memberId) - Number(a.owner_member_id === ctx.memberId));
  const takePhrase = (phrase: string) => {
    const needle = ` ${phrase} `;
    if (!rest.replace(/\s+/g, ' ').includes(needle)) return false;
    rest = rest.replace(/\s+/g, ' ').replace(needle, ' ');
    return true;
  };
  let walletId: string | null = mine.find((w) => takePhrase(normalize(w.name)))?.id ?? null;
  if (!walletId) {
    walletId = mine.find((w) => w.provider && (PROVIDER_WORDS[w.provider] ?? []).some(takePhrase))?.id ?? null;
  }

  const words = rest.split(' ').filter(Boolean);
  const kind: 'keluar' | 'masuk' = words.some((w) => INCOME_WORDS.includes(w)) ? 'masuk' : 'keluar';
  const note = words.filter((w) => !['dapat', 'terima', 'diterima', 'rp'].includes(w)).join(' ');
  const categoryId = guessCategory({ kind, text: note, counterparty: note, categories: ctx.categories, hints: ctx.hints, walletOwnerRole: null });

  return { kind, amount, walletId: walletId ?? ctx.defaultWallet[kind], categoryId, note };
}
