import { useQuery } from '@powersync/react-native';
import { router } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { copy } from '@/copy/id';
import { anonymize } from '@/domain/anonymize';
import { useData } from '@/data/queries/DataProvider';
import { setKv } from '@/data/repo/kv';
import { space } from '@/theme';
import { Button, ListRow, Paper, Screen, SectionTitle, SwitchRow, Txt } from '@/ui';
import { listener, type SeenPackage } from '../../modules/kidut-notification-listener';

export default function Pengembang() {
  const data = useData();
  const d = copy.dev;
  const [seen, setSeen] = useState<SeenPackage[]>([]);
  const [seeding, setSeeding] = useState(false);
  const samples = useQuery<{ package_name: string; title: string; body: string; posted_at: string }>(
    "SELECT package_name, title, body, posted_at FROM notification_log WHERE body != '' OR title != '' ORDER BY posted_at",
  ).data;

  useEffect(() => { listener.getSeenPackages().then((list) => setSeen(list.sort((a, b) => b.count - a.count))); }, []);

  const share = async () => {
    const file = new File(Paths.cache, 'kidut-contoh-notifikasi.json');
    file.create({ overwrite: true });
    file.write(JSON.stringify(samples.map((s) => ({ package: s.package_name, title: anonymize(s.title), body: anonymize(s.body), at: s.posted_at })), null, 2));
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json' });
  };
  const seed = async () => {
    setSeeding(true);
    const { seedDevTransactions } = await import('@/data/dev-seed');
    await seedDevTransactions();
    setSeeding(false);
  };

  return (
    <Screen back title={copy.settings.developer}>
      <Paper style={{ marginTop: space.x2 }}>
        <SwitchRow title={d.record} subtitle={d.recordHint} value={data.kv.recordSamples === '1'} onChange={(on) => setKv('recordSamples', on ? '1' : '0')} />
        <ListRow title={d.export} subtitle={samples.length ? d.exportHint : d.nothing} onPress={samples.length ? share : undefined} right={<Txt tabular>{samples.length}</Txt>} />
      </Paper>
      <SectionTitle>{d.seen}</SectionTitle>
      <Paper>
        {seen.length ? seen.map((s) => <ListRow key={s.pkg} title={s.pkg} right={<Txt tone="ink2">{d.count(s.count)}</Txt>} />) : <Txt tone="ink2" style={{ padding: space.x5 }}>{d.none}</Txt>}
      </Paper>
      {__DEV__ ? (
        <>
          <Paper style={{ marginTop: space.x6 }}>
            <ListRow title={d.gallery} chevron onPress={() => router.push('/dev/ui')} />
          </Paper>
          <View style={{ paddingHorizontal: space.x4, paddingTop: space.x3 }}>
            <Button variant="secondary" label={seeding ? d.seeding : d.seed} disabled={seeding} onPress={seed} />
          </View>
        </>
      ) : null}
    </Screen>
  );
}
