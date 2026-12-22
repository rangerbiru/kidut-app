import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { radius, size, space, useTheme } from '@/theme';
import { haptic, Keypad, Txt } from '@/ui';

/** 6 titik + keypad. `onComplete` mengembalikan pesan galat atau null. */
export function PinPad({ title, onComplete }: { title: string; onComplete: (pin: string) => Promise<string | null> }) {
  const { colors } = useTheme();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const type = (digits: string) => {
    if (pin.length >= 6) return;
    const next = (pin + digits).slice(0, 6);
    setError(null);
    setPin(next);
    if (next.length === 6) {
      onComplete(next).then((message) => {
        setPin('');
        if (message) { haptic.error(); setError(message); }
      });
    }
  };

  return (
    <View style={{ gap: space.x4 }}>
      <Txt variant="heading" center accessibilityRole="header">{title}</Txt>
      <View accessibilityLabel={`${pin.length}/6`} style={{ flexDirection: 'row', justifyContent: 'center', gap: space.x3 }}>
        {Array.from({ length: 6 }, (_, i) => (
          <View key={i} style={{ width: size.syncDot * 2, height: size.syncDot * 2, borderRadius: radius.full, backgroundColor: i < pin.length ? colors.ink : colors.line }} />
        ))}
      </View>
      <Txt variant="label" tone="danger" center accessibilityLiveRegion="assertive">{error ?? ' '}</Txt>
      <Keypad onDigits={type} onBackspace={() => setPin((p) => p.slice(0, -1))} onClear={() => setPin('')} onConfirm={() => {}} confirmDisabled confirmLabel={copy.common.done} />
    </View>
  );
}

/** Buat PIN dua kali. */
export function NewPinPad({ onDone }: { onDone: (pin: string) => void }) {
  const [first, setFirst] = useState<string | null>(null);
  return (
    <PinPad
      title={first ? copy.lock.repeatTitle : copy.lock.setTitle}
      onComplete={async (pin) => {
        if (!first) { setFirst(pin); return null; }
        if (pin !== first) { setFirst(null); return copy.lock.mismatch; }
        onDone(pin);
        return null;
      }}
    />
  );
}
