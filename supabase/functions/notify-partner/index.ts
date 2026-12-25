// Supabase Edge Function (Deno): kirim push FCM ke HP pasangan saat ada catatan final baru.
// Dipanggil pemicu database (migrasi 20261226000000_push.sql) dengan body { id } dan header x-kidut-secret.
//
// Rahasia:
//   Vault 'kidut_push_secret'             dibaca lewat RPC kidut_push_secret() (migrasi 20261227000000)
//   Edge Functions → Secrets FCM_SERVICE_ACCOUNT  isi JSON akun layanan Firebase
// SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY tersedia otomatis di Edge Functions; kunci ini hanya
// hidup di server, tidak pernah di aplikasi.
//
// Matikan "Verify JWT" untuk fungsi ini: pemanggilnya database, dijaga oleh rahasia di Vault.

import { createClient } from 'jsr:@supabase/supabase-js@2';

type Kind = 'keluar' | 'masuk' | 'pindah';
type PartnerTx = { name: string; kind: Kind; amount: number; category: string | null; from: string | null; to: string | null; note: string | null };

// Salinan src/domain/money.ts format() dan src/domain/activity.ts partnerMessage(). Ubah bersamaan.
const rupiah = (n: number) => `Rp ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
function partnerMessage(t: PartnerTx, hidden: boolean) {
  const amount = hidden ? '' : ` ${rupiah(t.amount)}`;
  const title = t.kind === 'pindah' ? `${t.name} memindahkan${amount || ' saldo'}` : `${t.name} mencatat ${t.kind}${amount}`;
  const parts = t.kind === 'pindah' ? [[t.from, t.to].filter(Boolean).join(' → ')] : [t.category, t.from, t.note?.trim()];
  return { title, body: parts.filter(Boolean).join(' · ') };
}

type ServiceAccount = { client_email: string; private_key: string; project_id: string; token_uri?: string };

const b64url = (bytes: Uint8Array | string) => {
  const s = typeof bytes === 'string' ? bytes : String.fromCharCode(...bytes);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

let cached: { token: string; until: number } | null = null;

async function accessToken(sa: ServiceAccount): Promise<string> {
  if (cached && cached.until > Date.now() + 60_000) return cached.token;
  const now = Math.floor(Date.now() / 1000);
  const tokenUri = sa.token_uri ?? 'https://oauth2.googleapis.com/token';
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64url(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: tokenUri, iat: now, exp: now + 3600,
  }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claims}`)));
  const res = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claims}.${b64url(sig)}` }),
  });
  if (!res.ok) throw new Error(`oauth ${res.status}`);
  const json = await res.json() as { access_token: string; expires_in: number };
  cached = { token: json.access_token, until: Date.now() + json.expires_in * 1000 };
  return json.access_token;
}

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  // rahasia dibaca dari Vault (satu-satunya salinan), bukan dari Secrets fungsi
  const given = req.headers.get('x-kidut-secret')?.trim() ?? '';
  const { data: expected, error: secretError } = await db.rpc('kidut_push_secret');
  if (secretError || typeof expected !== 'string' || !expected || given !== expected) {
    console.warn('forbidden', { header: given.length > 0, vault: typeof expected === 'string' && expected.length > 0, rpc: secretError?.message ?? null });
    return new Response('forbidden', { status: 403 });
  }

  const { id } = await req.json().catch(() => ({ id: null })) as { id: string | null };
  if (!id) return new Response('missing id', { status: 400 });

  const { data: tx } = await db.from('transactions')
    .select('id, household_id, kind, amount, wallet_id, to_wallet_id, category_id, note, created_by, status, deleted_at')
    .eq('id', id).maybeSingle();
  if (!tx || tx.status !== 'final' || tx.deleted_at) return new Response('skip', { status: 200 });

  const { data: tokens } = await db.from('push_tokens').select('token, hide_amounts')
    .eq('household_id', tx.household_id).neq('member_id', tx.created_by);
  if (!tokens?.length) return new Response('no tokens', { status: 200 });

  const [{ data: creator }, { data: category }, { data: wallets }] = await Promise.all([
    db.from('members').select('display_name').eq('id', tx.created_by).maybeSingle(),
    tx.category_id ? db.from('categories').select('name').eq('id', tx.category_id).maybeSingle() : Promise.resolve({ data: null }),
    db.from('wallets').select('id, name').in('id', [tx.wallet_id, tx.to_wallet_id].filter(Boolean)),
  ]);
  const walletName = (wid: string | null) => (wid ? wallets?.find((w) => w.id === wid)?.name ?? null : null);
  const base: PartnerTx = {
    name: creator?.display_name ?? 'Pasangan', kind: tx.kind as Kind, amount: Number(tx.amount),
    category: category?.name ?? null, from: walletName(tx.wallet_id), to: walletName(tx.to_wallet_id), note: tx.note,
  };

  const sa = JSON.parse(Deno.env.get('FCM_SERVICE_ACCOUNT') ?? '{}') as ServiceAccount;
  const bearer = await accessToken(sa);
  let sent = 0;
  for (const t of tokens) {
    const msg = partnerMessage(base, t.hide_amounts);
    const res = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: {
          token: t.token,
          notification: msg,
          // tag sama dengan identifier notifikasi lokal: bila keduanya tiba, Android mengganti, bukan menumpuk
          android: { priority: 'high', notification: { channel_id: 'kidut-pasangan', tag: `pasangan:${tx.id}` } },
          data: { url: '/aktivitas', tx: tx.id },
        },
      }),
    });
    if (res.ok) sent++;
    // token kedaluwarsa atau aplikasi dicopot: buang
    else if (res.status === 404 || res.status === 400) {
      const err = await res.text();
      if (err.includes('UNREGISTERED')) await db.from('push_tokens').delete().eq('token', t.token);
    }
  }
  return new Response(JSON.stringify({ sent }), { status: 200, headers: { 'Content-Type': 'application/json' } });
});
