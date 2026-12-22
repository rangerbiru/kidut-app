import { View } from 'react-native';
import { copy } from '@/copy/id';
import { icon as iconSize, pressScale, radius, size, space, stroke, useTheme } from '@/theme';
import { haptic } from './haptics';
import { Icon } from './icons';
import { PressScale } from './PressScale';
import { Txt } from './Txt';

const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['000', '0', '00']];

export interface KeypadProps {
  onDigits: (digits: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onConfirm: () => void;
  /** ✓ tampak nonaktif tetapi tetap bisa ditekan supaya bisa menjelaskan apa yang kurang */
  confirmDisabled?: boolean;
  confirmed?: boolean;
  confirmLabel?: string;
}

/** ⌫ di atas kolom kanan, ✓ setinggi 3 baris (05-SCREENS §5). */
export function Keypad({ onDigits, onBackspace, onClear, onConfirm, confirmDisabled, confirmed, confirmLabel }: KeypadProps) {
  const { colors } = useTheme();
  const key = {
    height: size.key, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surface, borderWidth: stroke.hair, borderColor: colors.line,
  } as const;
  const press = (fn: () => void) => () => { haptic.select(); fn(); };

  return (
    <View style={{ flexDirection: 'row', gap: space.x2 }}>
      <View style={{ flex: 3, gap: space.x2 }}>
        {rows.map((row) => (
          <View key={row[0]} style={{ flexDirection: 'row', gap: space.x2 }}>
            {row.map((d) => (
              <PressScale
                key={d}
                scale={pressScale.key}
                onPress={press(() => onDigits(d))}
                accessibilityRole="keyboardkey"
                accessibilityLabel={d}
                pressedStyle={{ backgroundColor: colors.sunken }}
                style={[key, { flex: 1 }]}
              >
                <Txt variant="title" tabular>{d}</Txt>
              </PressScale>
            ))}
          </View>
        ))}
      </View>
      <View style={{ flex: 1, gap: space.x2 }}>
        <PressScale
          scale={pressScale.key}
          onPress={press(onBackspace)}
          onLongPress={() => { haptic.medium(); onClear(); }}
          accessibilityRole="keyboardkey"
          accessibilityLabel={copy.a11y.backspace}
          accessibilityHint={copy.a11y.backspaceHint}
          pressedStyle={{ backgroundColor: colors.sunken }}
          style={key}
        >
          <Icon name="Backspace" size={iconSize.md} color={colors.ink} />
        </PressScale>
        <PressScale
          scale={pressScale.key}
          onPress={onConfirm}
          accessibilityRole="button"
          accessibilityLabel={confirmLabel ?? copy.common.save}
          accessibilityState={{ disabled: !!confirmDisabled }}
          style={{ flex: 1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: confirmDisabled ? colors.sunken : colors.brand }}
        >
          <Icon
            name={confirmed ? 'CheckFat' : 'Check'}
            size={iconSize.plus}
            color={confirmDisabled ? colors.ink3 : colors.onBrand}
            weight={confirmed ? 'fill' : 'regular'}
          />
        </PressScale>
      </View>
    </View>
  );
}
