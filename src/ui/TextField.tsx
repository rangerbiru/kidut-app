import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { radius, size, space, stroke, type as typeScale, useTheme } from '@/theme';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

export interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string | null;
  /** tampilkan tombol mata untuk kata sandi */
  secret?: boolean;
  secretLabels?: { show: string; hide: string };
  /** tanpa label terlihat (label tetap dibaca pembaca layar dan jadi placeholder) */
  bare?: boolean;
}

export function TextField({ label, error, secret, secretLabels, bare, style, editable = true, ...rest }: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  return (
    <View style={{ gap: space.x1 }}>
      {bare ? null : <Txt variant="label" tone="ink2">{label}</Txt>}
      <View
        style={{
          flexDirection: 'row', alignItems: 'center', backgroundColor: colors.sunken, borderRadius: radius.sm,
          borderWidth: stroke.focus, borderColor: error ? colors.danger : focused ? colors.brand : colors.sunken,
        }}
      >
        <TextInput
          {...rest}
          editable={editable}
          accessibilityLabel={label}
          secureTextEntry={secret && !shown}
          placeholder={bare ? label : rest.placeholder}
          placeholderTextColor={colors.ink3}
          selectionColor={colors.brand}
          onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
          // Android: lineHeight + padding bawaan mendorong placeholder ke atas; teks dipusatkan oleh tinggi kotak
          style={[typeScale.body, {
            flex: 1, minHeight: bare ? size.touch : size.button, paddingHorizontal: space.x3, paddingVertical: 0,
            lineHeight: undefined, includeFontPadding: false, textAlignVertical: rest.multiline ? 'top' : 'center',
            color: editable ? colors.ink : colors.ink3,
          }, style]}
        />
        {secret && secretLabels ? (
          <IconButton icon={shown ? 'EyeSlash' : 'Eye'} accessibilityLabel={shown ? secretLabels.hide : secretLabels.show} onPress={() => setShown((v) => !v)} tone="ink2" />
        ) : null}
      </View>
      {error ? <Txt variant="caption" tone="danger" accessibilityLiveRegion="polite">{error}</Txt> : null}
    </View>
  );
}
