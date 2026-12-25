import { useEffect, useState } from 'react';
import { copy } from '@/copy/id';
import { parseIds, partnerActivity, remember } from '@/domain/activity';
import { useData } from '@/data/queries/DataProvider';
import { byId } from '@/data/queries/select';
import { setKv } from '@/data/repo/kv';
import { SEEN_KEY } from '@/features/ActivityButton';
import { TxRow } from '@/features/ledger';
import { EmptyState, Paper, Screen, SectionTitle } from '@/ui';

const LIMIT = 50;

/** Catatan pasangan terbaru. Membuka layar ini = semuanya sudah dilihat. */
export default function Aktivitas() {
  const data = useData();
  const list = data.me ? partnerActivity(data.live, data.me.id).slice(0, LIMIT) : [];
  // yang "baru" dihitung sekali saat layar dibuka, supaya tidak pindah ke "Sebelumnya" di depan mata
  const [seenBefore] = useState(() => new Set(parseIds(data.kv[SEEN_KEY]) ?? []));
  const ids = list.map((t) => t.id).join(',');

  useEffect(() => {
    if (!ids) return;
    setKv(SEEN_KEY, JSON.stringify(remember(parseIds(data.kv[SEEN_KEY]) ?? [], ids.split(','))));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cukup saat daftar berubah
  }, [ids]);

  const categories = byId(data.categories);
  const wallets = byId(data.wallets);
  const fresh = list.filter((t) => !seenBefore.has(t.id));
  const earlier = list.filter((t) => seenBefore.has(t.id));

  return (
    <Screen back title={copy.activity.title}>
      {list.length === 0 ? <EmptyState icon="Bell" text={copy.activity.empty} /> : null}
      {fresh.length ? <SectionTitle>{copy.activity.fresh}</SectionTitle> : null}
      {fresh.length ? <Paper>{fresh.map((t) => <TxRow key={t.id} tx={t} categories={categories} wallets={wallets} />)}</Paper> : null}
      {earlier.length ? <SectionTitle>{copy.activity.earlier}</SectionTitle> : null}
      {earlier.length ? <Paper>{earlier.map((t) => <TxRow key={t.id} tx={t} categories={categories} wallets={wallets} />)}</Paper> : null}
    </Screen>
  );
}
