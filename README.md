# Aplikasi Absensi (Android)

Jam absen (WIB):
- Hadir: 06.00 - 07.00
- Pulang: Senin-Kamis 14.30 - 16.30, Jumat 11.00 - 13.00, Sabtu 12.30 - 14.30
- Libur: Minggu dan tanggal merah (terisi sampai 2027, bisa tambah manual di aplikasi)

## Cara mendapatkan file APK (sekitar 10 menit, gratis)
1. Buat akun di github.com, lalu buat repository baru (boleh private).
2. Ekstrak ZIP ini, lalu upload SEMUA isinya ke repository
   (Add file > Upload files). Pastikan folder `.github`, `www`, serta file
   `package.json` dan `capacitor.config.json` ikut terunggah. Paling mudah dari
   browser komputer (atau HP dengan mode "Situs desktop").
3. Buka tab **Actions**. Build jalan otomatis; jika tidak, pilih **Build APK** lalu **Run workflow**.
4. Tunggu sekitar 5-8 menit sampai centang hijau, klik run tersebut, lalu unduh
   artifact **absensi-apk** (di bagian bawah halaman).
5. Ekstrak, kirim `app-debug.apk` ke HP, buka, dan izinkan "Instal dari sumber tidak dikenal".

## Setelah terpasang
1. Buka aplikasi, tekan **Aktifkan / Perbarui Alarm**.
2. Izinkan notifikasi dan izin "Alarm & pengingat" bila diminta.
3. Pengaturan HP: matikan penghemat baterai untuk aplikasi Absensi agar alarm tidak tertunda.
