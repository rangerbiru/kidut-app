import { requireOptionalNativeModule } from 'expo';

export interface RawNotification {
  key: string;
  packageName: string;
  postTime: number;
  title: string;
  text: string;
  bigText: string;
}
export interface SeenPackage { pkg: string; count: number; lastAt: number }

interface NativeListener {
  isPermissionGranted(): boolean;
  openPermissionSettings(): void;
  setAllowedPackages(pkgs: string[]): void;
  drainQueue(): Promise<string[]>;
  getSeenPackages(): Promise<SeenPackage[]>;
  isIgnoringBatteryOptimizations(): boolean;
  openBatterySettings(): void;
  addListener(event: 'onNotification', listener: () => void): { remove(): void };
}

const native = requireOptionalNativeModule<NativeListener>('KidutNotificationListener');

export const listener = {
  available: !!native,
  isPermissionGranted: () => native?.isPermissionGranted() ?? false,
  openPermissionSettings: () => native?.openPermissionSettings(),
  setAllowedPackages: (pkgs: string[]) => native?.setAllowedPackages(pkgs),
  drainQueue: async (): Promise<RawNotification[]> => ((await native?.drainQueue()) ?? []).map((l) => JSON.parse(l) as RawNotification),
  getSeenPackages: async (): Promise<SeenPackage[]> => (await native?.getSeenPackages()) ?? [],
  isIgnoringBatteryOptimizations: () => native?.isIgnoringBatteryOptimizations() ?? false,
  openBatterySettings: () => native?.openBatterySettings(),
  onNotification: (fn: () => void) => native?.addListener('onNotification', fn),
};
