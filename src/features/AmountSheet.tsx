import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { MAX_AMOUNT } from '@/domain/rules';
import { space } from '@/theme';
import { haptic, Keypad, Money, Sheet, Txt } from '@/ui';

/** Tambah digit ke nominal; melewati batas ditolak. */
export function pushDigits(current: number, digits: string): number | null {
  const next = Number(`${current}${digits}`);
  return next > MAX_AMOUNT ? null : next;
}

export interface AmountSheetProps {
  visible: boolean;
  title: string;
  initial?: number;
  allowZero?: boolean;
  note?: string;
  onClose: () => void;
  onSubmit: (amount: number) => void;
}

/** Keypad dalam lembar, dipakai untuk saldo, harga nyata, anggaran, dan target. */
export function AmountSheet(props: AmountSheetProps) {
  return (
    <Sheet visible={props.visible} onClose={props.onClose} title={props.title}>
      {props.visible ? <Body {...props} /> : null}
    </Sheet>
  );
}

function Body({ initial = 0, allowZero, note, onSubmit }: AmountSheetProps) {
  const [amount, setAmount] = useState(initial);
  const [tooBig, setTooBig] = useState(false);
  const invalid = !allowZero && amount === 0;
  return (
    <View style={{ gap: space.x3 }}>
      {note ? <Txt variant="label" tone="ink2">{note}</Txt> : null}
      <Money amount={amount} size="XL" roll style={{ justifyContent: 'flex-end' }} />
      {tooBig ? <Txt variant="caption" tone="danger">{copy.errors.amount_too_big}</Txt> : null}
      <Keypad
        onDigits={(d) => {
          const next = pushDigits(amount, d);
          setTooBig(next === null);
          if (next !== null) setAmount(next);
        }}
        onBackspace={() => { setTooBig(false); setAmount((a) => Math.floor(a / 10)); }}
        onClear={() => { setTooBig(false); setAmount(0); }}
        confirmDisabled={invalid}
        onConfirm={() => (invalid ? haptic.error() : onSubmit(amount))}
      />
    </View>
  );
}
