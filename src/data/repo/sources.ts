import type { Provider } from '@/parsers/notifications';
import { listener } from '../../../modules/kidut-notification-listener';
import { db } from '../powersync/db';
import { insert, update, write } from './base';

/** Sumber notifikasi hanya tersimpan di HP ini; package aktif diteruskan ke layanan native. */
export async function saveSource(provider: Provider, row: { package_name: string; wallet_id: string | null; enabled: number }) {
  await write(async (tx) => {
    const found = await tx.getOptional<{ id: string }>('SELECT id FROM notification_sources WHERE provider = ?', [provider]);
    if (found) await update(tx, 'notification_sources', found.id, row, false);
    else await insert(tx, 'notification_sources', { id: provider, provider, ...row });
  });
  const active = await db.getAll<{ package_name: string }>('SELECT package_name FROM notification_sources WHERE enabled = 1');
  listener.setAllowedPackages(active.map((a) => a.package_name));
}
