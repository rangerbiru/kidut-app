import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { createMMKV } from 'react-native-mmkv';

/** PIN 6 digit disimpan sebagai hash bergaram di secure store. */
const flags = createMMKV({ id: 'kidut-lock' });

export const isLockEnabled = () => flags.getBoolean('enabled') ?? false;

const hash = (pin: string, salt: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);

export async function setPin(pin: string) {
  if (!/^\d{6}$/.test(pin)) throw new Error('pin_invalid');
  const salt = Crypto.randomUUID();
  await SecureStore.setItemAsync('pinSalt', salt);
  await SecureStore.setItemAsync('pinHash', await hash(pin, salt));
  flags.set('enabled', true);
}

export async function checkPin(pin: string) {
  const salt = await SecureStore.getItemAsync('pinSalt');
  const stored = await SecureStore.getItemAsync('pinHash');
  return !!salt && !!stored && (await hash(pin, salt)) === stored;
}

export async function disableLock() {
  await SecureStore.deleteItemAsync('pinSalt');
  await SecureStore.deleteItemAsync('pinHash');
  flags.set('enabled', false);
}

export async function tryBiometric(prompt: string, cancel: string): Promise<boolean> {
  if (!(await LocalAuthentication.hasHardwareAsync()) || !(await LocalAuthentication.isEnrolledAsync())) return false;
  return (await LocalAuthentication.authenticateAsync({ promptMessage: prompt, cancelLabel: cancel, disableDeviceFallback: true })).success;
}
