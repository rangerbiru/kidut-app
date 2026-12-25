import { db, startSync } from '@/data/powersync/db';
import { runMaintenance } from './maintenance';

const MIN_MS = 600;
const SYNC_WAIT_MS = 8000;

/** Tarik ke bawah: sambung ulang sinkron bila putus, tunggu unduhan selesai, lalu jalankan perawatan. */
export async function refreshAll(): Promise<void> {
  const started = Date.now();
  if (!db.currentStatus.connected) await startSync().catch(() => false);
  await new Promise<void>((resolve) => {
    const done = () => { off(); clearTimeout(timer); resolve(); };
    const timer = setTimeout(done, SYNC_WAIT_MS);
    const off = db.registerListener({
      statusChanged: (s) => { if (s.connected && !s.dataFlowStatus?.downloading && !s.dataFlowStatus?.uploading) done(); },
    });
    const s = db.currentStatus;
    if (s.connected && !s.dataFlowStatus?.downloading && !s.dataFlowStatus?.uploading) done();
  });
  await runMaintenance().catch(() => undefined);
  const left = MIN_MS - (Date.now() - started);
  if (left > 0) await new Promise((r) => setTimeout(r, left));
}
