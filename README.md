# Aplikasi Absensi (Android)

Jam absen (WIB):
- Hadir: 06.00 - 07.00
- Pulang: Senin-Kamis 14.30 - 16.30, Jumat 11.00 - 13.00, Sabtu 12.30 - 14.30
- Libur: Minggu dan tanggal merah (terisi sampai 2027, bisa tambah manual di aplikasi)

## Cara mendapatkan file APK
1. Unggah semua file proyek ini ke repository GitHub (termasuk folder `.github`), lalu push perubahan. Build berjalan otomatis.
2. Buka tab **Actions**, pilih run **Build APK** yang sudah selesai dengan centang hijau, lalu unduh artifact **absensi-apk**.
3. Ekstrak artifact, kirim `app-debug.apk` ke HP, buka, dan izinkan "Instal dari sumber tidak dikenal".

Folder `www` dibuat otomatis dari `index.html`, `app.js`, dan `style.css` saat build.

## Setelah terpasang
1. Buka aplikasi, tekan **Aktifkan / Perbarui Alarm**.
2. Izinkan notifikasi dan izin "Alarm & pengingat" bila diminta.
3. Pengaturan HP: matikan penghemat baterai untuk aplikasi Absensi agar alarm tidak tertunda.
