# Shape: Beranda (mode Operate)

**Pertanyaan yang dijawab, berurutan:** (1) berapa aman dipakai hari ini, (2) uang siapa berapa, (3) apa yang perlu kusetujui, (4) apa yang hampir lewat, (5) apa yang baru tercatat.

**Urutan:** kepala (inisial, siklus, sinkron, mata) → kalimat "Aman dipakai" → tiga saldo berstempel → [Perlu dicek] → [Anggaran hampir habis] → buku kas Hari ini & Kemarin (≤ 15) → "Lihat semua transaksi".
Bagian dalam [] hilang sama sekali bila kosong. Satu-satunya kotak bergaris adalah "Perlu dicek" karena butuh tindakan.

**Status:** memuat (garis skeleton > 150 ms), kosong (kalimat + tandai nihil), per hari ≤ 0 (kalimat peringatan), offline (baris sinkron saja), nominal tersembunyi.

**Gerak:** hanya momen Tersimpan; putaran digit saat data berubah; tidak ada animasi masuk.
