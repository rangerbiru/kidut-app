import { useQuery, useStatus } from '@powersync/react-native';
import type { SyncState } from '@/ui';

export function useSyncState(): SyncState {
  const status = useStatus();
  const pending = useQuery<{ n: number }>('SELECT count(*) AS n FROM ps_crud').data[0]?.n ?? 0;
  if (status.dataFlowStatus?.uploading || status.dataFlowStatus?.downloading) return { kind: 'syncing' };
  return pending > 0 ? { kind: 'pending', count: pending } : { kind: 'synced' };
}
