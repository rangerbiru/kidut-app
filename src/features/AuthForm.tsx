import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { isServerConfigured } from '@/data/env';
import { useSession } from '@/data/session';
import { supabase } from '@/data/supabase';
import { space } from '@/theme';
import { Button, Chip, Notice, Screen, TextField, Txt } from '@/ui';
import { errorText } from './authError';

export function AuthForm({ mode }: { mode: 'masuk' | 'daftar' }) {
  const setUserId = useSession((s) => s.setUserId);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'suami' | 'istri'>('suami');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const signUp = mode === 'daftar';

  const submit = async () => {
    if (!supabase) return setError(copy.errors.not_configured);
    if (signUp && !name.trim()) return setError(copy.errors.name_empty);
    setBusy(true);
    setError(null);
    try {
      const credentials = { email: email.trim(), password };
      const { data, error: failed } = signUp
        ? await supabase.auth.signUp({ ...credentials, options: { data: { display_name: name.trim(), role } } })
        : await supabase.auth.signInWithPassword(credentials);
      if (failed) throw failed;
      if (!data.session) throw new Error('generic');
      useSession.getState().setFresh(signUp);
      setUserId(data.session.user.id);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const devData = async () => {
    const { seedDevHousehold } = await import('@/data/dev-seed');
    await seedDevHousehold();
    useSession.getState().setOnboarded(true);
  };

  return (
    <Screen contentStyle={{ paddingHorizontal: space.x5, paddingTop: space.x14, gap: space.x4 }}>
      <View style={{ gap: space.x1, paddingBottom: space.x4 }}>
        <Txt variant="title" tone="brand" accessibilityRole="header">{copy.appName}</Txt>
        <Txt tone="ink2">{copy.tagline}</Txt>
      </View>
      {!isServerConfigured ? <Notice tone="warn" text={copy.errors.not_configured} /> : null}
      <TextField label={copy.auth.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <TextField label={copy.auth.password} value={password} onChangeText={setPassword} secret secretLabels={{ show: copy.auth.show, hide: copy.auth.hide }} autoCapitalize="none" />
      {signUp ? (
        <>
          <TextField label={copy.auth.nickname} value={name} onChangeText={setName} maxLength={30} />
          <View style={{ flexDirection: 'row', gap: space.x2 }} accessibilityLabel={copy.auth.role}>
            <Chip label={copy.owner.suami} selected={role === 'suami'} onPress={() => setRole('suami')} />
            <Chip label={copy.owner.istri} selected={role === 'istri'} onPress={() => setRole('istri')} />
          </View>
        </>
      ) : null}
      {error ? <Txt tone="danger" variant="label" accessibilityLiveRegion="assertive">{error}</Txt> : null}
      <Button label={signUp ? copy.auth.signUp : copy.auth.signIn} onPress={submit} loading={busy} disabled={!email || !password} />
      <Button variant="ghost" label={signUp ? copy.auth.toSignIn : copy.auth.toSignUp} onPress={() => router.replace(signUp ? '/masuk' : '/daftar')} />
      {__DEV__ && !isServerConfigured ? <Button variant="secondary" label={copy.auth.devData} onPress={devData} /> : null}
    </Screen>
  );
}
