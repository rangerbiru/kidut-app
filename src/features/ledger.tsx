import { router } from 'expo-router';
import { copy } from '@/copy/id';
import { useData } from '@/data/queries/DataProvider';
import { ledgerProps } from '@/data/queries/select';
import { deleteTransaction, restoreTransaction } from '@/data/repo/transactions';
import type { Category, Tx, Wallet } from '@/data/rows';
import { useSnackbar } from '@/store/snackbar';
import { useUi } from '@/store/ui';
import { LedgerRow } from '@/ui';
import { SwipeRow } from './SwipeRow';

export function removeTransaction(id: string) {
  deleteTransaction(id);
  useSnackbar.getState().show({ message: copy.tx.deleted, actionLabel: copy.common.undo, onAction: () => { useUi.getState().restored(id); restoreTransaction(id); } });
}

/** Baris buku kas lengkap: ketuk = ubah, geser kiri = hapus + Urungkan. */
export function TxRow({ tx, categories, wallets }: { tx: Tx; categories: Map<string, Category>; wallets: Map<string, Wallet> }) {
  const data = useData();
  const saved = useUi((s) => s.lastSavedId === tx.id);
  const restoredRow = useUi((s) => s.lastRestoredId === tx.id);
  return (
    <SwipeRow left={{ icon: 'Trash', tone: 'danger', label: copy.common.delete, run: () => removeTransaction(tx.id) }}>
      <LedgerRow
        {...ledgerProps(data, tx, categories, wallets)}
        hidden={data.kv.hideAmounts === '1'}
        isNew={saved}
        isRestored={restoredRow}
        onPress={() => router.push({ pathname: '/tambah', params: { id: tx.id } })}
      />
    </SwipeRow>
  );
}
