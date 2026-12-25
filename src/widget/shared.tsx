import { FlexWidget, SvgWidget, TextWidget, type ColorProp } from 'react-native-android-widget';
import { copy } from '@/copy/id';
import { palettes, type Scheme } from '@/theme/colors';
import { icon, radius, space, stroke } from '@/theme/layout';

export const widgetPalette = (scheme: Scheme) => palettes[scheme] as unknown as Record<keyof (typeof palettes)['light'], ColorProp & `#${string}`>;

/** Phosphor regular, di-inline (08 §A.3). */
const PATHS = {
  keluar: 'M200 64v104a8 8 0 0 1-16 0V83.31L69.66 197.66a8 8 0 0 1-11.32-11.32L172.69 72H88a8 8 0 0 1 0-16h104a8 8 0 0 1 8 8Z',
  masuk: 'M197.66 69.66 83.31 184H168a8 8 0 0 1 0 16H64a8 8 0 0 1-8-8V88a8 8 0 0 1 16 0v84.69L186.34 58.34a8 8 0 0 1 11.32 11.32Z',
};

/** compact: kotak sempit, ikon disembunyikan supaya teks tidak keluar dari tombol. */
export function QuickButton({ kind, scheme, bordered, compact }: { kind: 'keluar' | 'masuk'; scheme: Scheme; bordered?: boolean; compact?: boolean }) {
  const c = widgetPalette(scheme);
  const color = kind === 'masuk' ? c.brand : c.ink;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="${color}" d="${PATHS[kind]}"/></svg>`;
  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: `kidut://tambah?jenis=${kind}&src=widget` }}
      accessibilityLabel={copy.a11y.addKind(copy.kind[kind])}
      style={{
        flex: 1, height: 'match_parent', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexGap: space.x2,
        ...(bordered ? { backgroundColor: c.sunken, borderRadius: radius.md } : {}),
      }}
    >
      {compact ? null : <SvgWidget svg={svg} style={{ width: icon.row, height: icon.row }} />}
      <TextWidget text={copy.kind[kind]} maxLines={1} style={{ fontSize: compact ? 13 : 14, fontFamily: 'GoogleSans_700Bold', color }} />
    </FlexWidget>
  );
}

export const panelStyle = (scheme: Scheme) => {
  const c = widgetPalette(scheme);
  return { width: 'match_parent', height: 'match_parent', backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: stroke.hair, borderColor: c.line } as const;
};
