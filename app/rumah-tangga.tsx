import { Redirect } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, Share, TextInput, View } from 'react-native';
import { copy } from '@/copy/id';
import { db, startSync } from '@/data/powersync/db';
import { useData } from '@/data/queries/DataProvider';
import { createHousehold, joinHousehold } from '@/data/repo/households';
import { useSession } from '@/data/session';
import { supabase } from '@/data/supabase';
import { errorText } from '@/features/authError';
import { radius, size, space, stroke, type as typeScale, useTheme } from '@/theme';
import { Button, Chip, ListRow, Screen, TextField, Txt } from '@/ui';
import { unregisterPush } from '@/services/push';

type Step = 'pilih' | 'buat' | 'gabung' | 'kode';

export default function RumahTangga() {
  const data = useData();
  const [step, setStep] = useState<Step>('pilih');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'suami' | 'istri'>('suami');
  const [code, setCode] = useState('');
  const [invite, setInvite] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  // isi dari pendaftaran
  useEffect(() => {
    supabase?.auth.getUser().then(({ data: auth }) => {
      const meta = auth.user?.user_metadata as { display_name?: string; role?: 'suami' | 'istri' } | undefined;
      if (meta?.display_name) setName(meta.display_name);
      if (meta?.role) setRole(meta.role);
    });
  }, []);

  if (data.me && (done || step === 'pilih')) return <Redirect href="/dompet-awal" />;

  const sync = async () => {
    // tunggu sinkron pertama hanya bila benar-benar tersambung; kalau tidak, waitForFirstSync menggantung
    if (await startSync()) await db.waitForFirstSync();
  };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try { await fn(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };

  const create = () => run(async () => {
    const r = await createHousehold(name, role);
    setInvite(r.invite_code);
    setStep('kode');
    await sync();
  });
  const join = () => run(async () => {
    await joinHousehold(code, name, role);
    await sync();
    setDone(true);
  });

  const signOut = async () => {
    await unregisterPush().catch(() => undefined);
    await supabase?.auth.signOut();
    useSession.getState().setUserId(null);
  };

  const person = (
    <>
      <TextField label={copy.auth.nickname} value={name} onChangeText={setName} maxLength={30} />
      <View style={{ flexDirection: 'row', gap: space.x2 }}>
        <Chip label={copy.owner.suami} selected={role === 'suami'} onPress={() => setRole('suami')} />
        <Chip label={copy.owner.istri} selected={role === 'istri'} onPress={() => setRole('istri')} />
      </View>
    </>
  );
  const problem = error ? <Txt variant="label" tone="danger" accessibilityLiveRegion="assertive">{error}</Txt> : null;
  const content = { paddingHorizontal: space.x5, gap: space.x4 };

  if (step === 'kode') {
    const shown = `${invite.slice(0, 3)} ${invite.slice(3)}`;
    return (
      <Screen title={copy.household.code} contentStyle={content}>
        <Txt tone="ink2">{copy.household.codeHint}</Txt>
        <Txt variant="amountL" tabular selectable>{shown}</Txt>
        {problem}
        <Button variant="secondary" label={copy.household.share} icon="Share" onPress={() => Share.share({ message: copy.household.shareText(invite) })} />
        <Button label={copy.common.next} loading={busy} onPress={() => setDone(true)} />
      </Screen>
    );
  }
  if (step === 'buat') {
    return (
      <Screen title={copy.household.create} contentStyle={content}>
        {person}
        {problem}
        <Button label={copy.household.create} loading={busy} disabled={!name.trim()} onPress={create} />
        <Button variant="ghost" label={copy.common.back} onPress={() => setStep('pilih')} />
      </Screen>
    );
  }
  if (step === 'gabung') {
    return (
      <Screen title={copy.household.join} contentStyle={content}>
        <CodeInput value={code} onChange={setCode} />
        {person}
        {problem}
        <Button label={copy.household.joinCta} loading={busy} disabled={code.length !== 6 || !name.trim()} onPress={join} />
        <Button variant="ghost" label={copy.common.back} onPress={() => setStep('pilih')} />
      </Screen>
    );
  }
  return (
    <Screen title={copy.household.title} footer={<Button variant="ghost" label={copy.household.signOut} onPress={signOut} />}>
      <ListRow title={copy.household.create} subtitle={copy.household.createHint} chevron onPress={() => setStep('buat')} />
      <ListRow title={copy.household.join} subtitle={copy.household.joinHint} chevron onPress={() => setStep('gabung')} />
    </Screen>
  );
}

/** 6 kotak digit di atas satu input tersembunyi (mendukung tempel). */
function CodeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { colors } = useTheme();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <Pressable onPress={() => input.current?.focus()} accessibilityLabel={copy.household.enterCode}>
      <View style={{ flexDirection: 'row', gap: space.x2 }}>
        {Array.from({ length: 6 }, (_, i) => (
          <View key={i} style={{ flex: 1, minHeight: size.digitCode, borderRadius: radius.md, borderWidth: stroke.hair, borderColor: i === value.length ? colors.brand : colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Txt variant="title" tabular>{value[i] ?? ''}</Txt>
          </View>
        ))}
      </View>
      <TextInput
        ref={input}
        autoFocus
        value={value}
        onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        style={[typeScale.body, { position: 'absolute', opacity: 0, width: '100%', height: '100%' }]}
      />
    </Pressable>
  );
}
