import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { space, usePreferences, useTheme } from '@/theme';
import { useSnackbar } from '@/store/snackbar';
import {
  Button, Card, CategoryTile, Chip, DayHeader, EmptyState, IconButton, Keypad, LedgerRow, Money, Notice,
  OwnerStamp, ProgressBar, Screen, SectionTitle, Segmented, Sheet, SnackbarHost, SyncStatus, TabBar, TextField, Txt,
} from '@/ui';

/** Galeri komponen. Hanya build development; semua data di sini contoh. */
export default function DevUi() {
  if (!__DEV__) return <Redirect href="/" />;
  return <Gallery />;
}

const variants = ['amountXL', 'amountL', 'title', 'heading', 'body', 'bodyStrong', 'label', 'caption', 'micro'] as const;

function Gallery() {
  const { scheme } = useTheme();
  const setTheme = usePreferences((s) => s.setTheme);
  const show = useSnackbar((s) => s.show);
  const [kind, setKind] = useState<'keluar' | 'masuk' | 'pindah'>('keluar');
  const [category, setCategory] = useState('ForkKnife');
  const [sheet, setSheet] = useState(false);
  const [digits, setDigits] = useState('45000');
  const [amount, setAmount] = useState(241000);
  const [tab, setTab] = useState('home');
  const [fresh, setFresh] = useState(false);
  const pad = { paddingHorizontal: space.x5, gap: space.x3 };
  const wrap = { flexDirection: 'row', flexWrap: 'wrap', gap: space.x3 } as const;

  return (
    <Screen
      title="Komponen"
      back
      right={<IconButton icon={scheme === 'dark' ? 'Sun' : 'Moon'} accessibilityLabel="Ganti tema" onPress={() => setTheme(scheme === 'dark' ? 'light' : 'dark')} />}
    >
      <SectionTitle>Huruf</SectionTitle>
      <View style={pad}>{variants.map((v) => <Txt key={v} variant={v}>{v} 1.250.000</Txt>)}</View>

      <SectionTitle>Money</SectionTitle>
      <View style={pad}>
        <Money amount={45000} size="XL" kind="keluar" />
        <Money amount={amount} size="L" roll />
        <Button variant="secondary" label="Ubah angka" onPress={() => setAmount((a) => a + 7000)} />
        <Money amount={9200000} kind="masuk" />
        <Money amount={500000} kind="pindah" />
        <Money amount={999999999} kind="keluar" />
        <Money amount={45000} hidden />
      </View>

      <SectionTitle>Tombol</SectionTitle>
      <View style={pad}>
        <Button label="Simpan" onPress={() => {}} />
        <Button variant="secondary" label="Bagikan kode" icon="Share" onPress={() => {}} />
        <Button variant="ghost" label="Lihat semua transaksi" onPress={() => {}} />
        <Button variant="danger" label="Hapus" onPress={() => {}} />
        <Button label="Nonaktif" disabled onPress={() => {}} />
        <Button label="Memuat" loading onPress={() => {}} />
        <View style={wrap}>
          <IconButton icon="Trash" accessibilityLabel="Hapus" onPress={() => {}} />
          <IconButton icon="Eye" accessibilityLabel="Tampilkan nominal" onPress={() => {}} />
          <IconButton icon="X" accessibilityLabel="Tutup" disabled onPress={() => {}} />
        </View>
      </View>

      <SectionTitle>Chip, segmented, kategori</SectionTitle>
      <View style={pad}>
        <View style={wrap}>
          <Chip label="Hari ini" icon="CalendarBlank" caret onPress={() => {}} />
          <Chip label="GoPay" leading={<OwnerStamp owner="suami" initial="A" />} caret onPress={() => {}} />
          <Chip label="Terpilih" selected onPress={() => {}} />
          <Chip label="Nonaktif" disabled onPress={() => {}} />
        </View>
        <Segmented value={kind} onChange={setKind} options={[{ value: 'keluar', label: 'Keluar' }, { value: 'masuk', label: 'Masuk' }, { value: 'pindah', label: 'Pindah' }]} />
        <View style={wrap}>
          {[['ForkKnife', 'Makan & Minum'], ['Basket', 'Belanja Dapur'], ['Motorcycle', 'Transportasi'], ['GasPump', 'Bensin']].map(([icon, name]) => (
            <CategoryTile key={icon} icon={icon} name={name} selected={category === icon} onPress={() => setCategory(icon)} />
          ))}
        </View>
        <View style={wrap}>
          <OwnerStamp owner="suami" initial="A" name="Arrafi" />
          <OwnerStamp owner="istri" initial="W" name="Wulan" />
          <OwnerStamp owner="bersama" initial="B" name="Bersama" />
        </View>
      </View>

      <SectionTitle>Buku kas</SectionTitle>
      <DayHeader label="Hari ini" total={-73000} />
      <LedgerRow key={String(fresh)} isNew={fresh} icon="ForkKnife" title="Makan siang" subtitle="Makan & Minum · GoPay" owner="suami" ownerInitial="A" amount={45000} kind="keluar" time="12.30" onPress={() => {}} />
      <LedgerRow icon="Briefcase" title="Gaji tanggal 25 dengan nama yang sangat panjang sekali" subtitle="Gaji · Rekening Bersama" owner="bersama" ownerInitial="B" amount={999999999} kind="masuk" time="07.45" sourceIcon="ArrowsClockwise" onPress={() => {}} />
      <View style={pad}><Button variant="secondary" label="Putar momen Tersimpan" onPress={() => setFresh((f) => !f)} /></View>

      <SectionTitle>Kartu, notice, progress</SectionTitle>
      <View style={pad}>
        <Card><Txt>Kartu: surface, garis tepi, tanpa bayangan.</Txt></Card>
        <Notice tone="warn" text="Makan & Minum sudah 86% dari anggaran." />
        <Notice text="Pemasukan kelas online akan terdeteksi dari notifikasi." />
        <Notice tone="danger" text="Anggaran Hiburan lewat 12%." actionLabel="Lihat" onAction={() => {}} />
        <ProgressBar ratio={0.4} label="Aman" />
        <ProgressBar ratio={0.86} status="hampir" label="Hampir habis" />
        <ProgressBar ratio={1.12} status="lewat" label="Lewat" />
        <SyncStatus state={{ kind: 'synced' }} />
        <SyncStatus state={{ kind: 'syncing' }} />
        <SyncStatus state={{ kind: 'pending', count: 3 }} />
        <TextField label="Catatan" placeholder="Makan siang" />
        <TextField label="Email" error="Email belum benar. Cek lagi ejaannya." />
      </View>
      <EmptyState text="Belum ada catatan hari ini. Ketuk + untuk mencatat, atau tandai hari ini nihil." actionLabel="Tandai hari ini nihil" onAction={() => {}} />

      <SectionTitle>Lembar & snackbar</SectionTitle>
      <View style={pad}>
        <Button variant="secondary" label="Buka lembar" onPress={() => setSheet(true)} />
        <Button variant="secondary" label="Tampilkan snackbar" onPress={() => show({ message: 'Transaksi dihapus', actionLabel: 'Urungkan' })} />
        <View style={{ height: space.x14 + space.x4 }}><SnackbarHost style={{ bottom: 0, left: 0, right: 0 }} /></View>
      </View>
      <Sheet visible={sheet} onClose={() => setSheet(false)} title="Pilih dompet">
        <Txt tone="ink2">Geser ke bawah untuk menutup.</Txt>
        <Button label="Simpan" onPress={() => setSheet(false)} />
      </Sheet>

      <SectionTitle>Keypad</SectionTitle>
      <View style={pad}>
        <Money amount={Number(digits || '0')} size="XL" roll />
        <Keypad onDigits={(d) => setDigits((v) => (v + d).replace(/^0+/, '').slice(0, 9))} onBackspace={() => setDigits((v) => v.slice(0, -1))} onClear={() => setDigits('')} onConfirm={() => {}} confirmDisabled={!digits} />
      </View>

      <SectionTitle>Tab bar</SectionTitle>
      <TabBar
        activeKey={tab}
        onSelect={setTab}
        onAdd={() => {}}
        items={[{ key: 'home', label: 'Beranda', icon: 'House' }, { key: 'report', label: 'Laporan', icon: 'ChartBar' }, { key: 'shopping', label: 'Belanja', icon: 'ListChecks' }, { key: 'savings', label: 'Tabungan', icon: 'PiggyBank' }]}
      />
    </Screen>
  );
}
