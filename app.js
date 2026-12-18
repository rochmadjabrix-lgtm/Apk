(function () {
  'use strict';
  var TZ = 'Asia/Jakarta';
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  // Tanggal merah (libur nasional + cuti bersama) sesuai SKB 3 Menteri
  var LIBUR = {
    '2026-12-24': 'Cuti Bersama Natal',
    '2026-12-25': 'Hari Raya Natal',
    '2027-01-01': 'Tahun Baru 2027',
    '2027-01-05': 'Isra Mikraj',
    '2027-02-05': 'Cuti Bersama Imlek',
    '2027-02-06': 'Tahun Baru Imlek',
    '2027-03-08': 'Hari Suci Nyepi',
    '2027-03-09': 'Cuti Bersama Idul Fitri',
    '2027-03-10': 'Idul Fitri',
    '2027-03-11': 'Idul Fitri',
    '2027-03-12': 'Cuti Bersama Idul Fitri',
    '2027-03-15': 'Cuti Bersama Idul Fitri',
    '2027-03-25': 'Cuti Bersama Wafat Isa Almasih',
    '2027-03-26': 'Wafat Isa Almasih',
    '2027-03-28': 'Paskah',
    '2027-05-01': 'Hari Buruh',
    '2027-05-06': 'Kenaikan Isa Almasih',
    '2027-05-17': 'Idul Adha',
    '2027-05-18': 'Cuti Bersama Idul Adha',
    '2027-05-19': 'Cuti Bersama Waisak',
    '2027-05-20': 'Hari Raya Waisak',
    '2027-06-01': 'Hari Lahir Pancasila',
    '2027-06-06': 'Tahun Baru Islam',
    '2027-08-15': 'Maulid Nabi',
    '2027-08-17': 'Hari Kemerdekaan RI',
    '2027-12-24': 'Cuti Bersama Natal',
    '2027-12-25': 'Hari Raya Natal',
    '2027-12-26': 'Isra Mikraj'
  };
  var LIBUR_SAMPAI = 2027;

  var HADIR = { start: 6 * 60, end: 7 * 60 };            // 06.00 - 07.00
  function pulangWin(dow) {
    if (dow >= 1 && dow <= 4) return { start: 14 * 60 + 30, end: 16 * 60 + 30 };
    if (dow === 5) return { start: 11 * 60, end: 13 * 60 };
    if (dow === 6) return { start: 12 * 60 + 30, end: 14 * 60 + 30 };
    return null;
  }
  function winOf(type, dow) { return type === 'hadir' ? HADIR : pulangWin(dow); }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(min) { return pad(Math.floor(min / 60)) + '.' + pad(min % 60); }

  function wib(date) {
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23'
    }).formatToParts(date);
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var y = +o.year, m = +o.month, d = +o.day;
    return {
      y: y, m: m, d: d, h: (+o.hour) % 24, mi: +o.minute, s: +o.second,
      dow: new Date(Date.UTC(y, m - 1, d)).getUTCDay(),
      key: y + '-' + pad(m) + '-' + pad(d)
    };
  }

  // ---- penyimpanan ----
  function load(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var records = load('absen_rec', {});
  var custom = load('absen_libur', []);

  function holidayName(key, dow) {
    if (dow === 0) return 'Hari Minggu';
    if (LIBUR[key]) return LIBUR[key];
    if (custom.indexOf(key) >= 0) return 'Libur tambahan';
    return null;
  }

  function slotState(type, t) {
    var rec = records[t.key] || {};
    var libur = holidayName(t.key, t.dow);
    if (libur) return { text: 'Libur: ' + libur, cls: '', can: false };
    if (rec[type]) return { text: 'Sudah absen pukul ' + rec[type], cls: 'ok', can: false };
    var w = winOf(type, t.dow);
    var secs = t.h * 3600 + t.mi * 60 + t.s;
    if (secs < w.start * 60) return { text: 'Belum dibuka. Dibuka pukul ' + fmt(w.start) + ' WIB', cls: '', can: false };
    if (secs < w.end * 60 + 60) return { text: 'Sedang dibuka sampai ' + fmt(w.end) + ' WIB', cls: 'ok', can: true };
    return { text: 'Waktu absen sudah lewat. Tidak bisa absen.', cls: 'bad', can: false };
  }

  var $ = function (id) { return document.getElementById(id); };

  function tick() {
    var t = wib(new Date());
    $('clock').textContent = pad(t.h) + ':' + pad(t.mi) + ':' + pad(t.s);
    $('date').textContent = HARI[t.dow] + ', ' + t.d + ' ' + BULAN[t.m - 1] + ' ' + t.y + ' (WIB)';
    var lib = holidayName(t.key, t.dow);
    $('dayinfo').textContent = lib ? 'Libur: ' + lib : 'Hari kerja';
    ['hadir', 'pulang'].forEach(function (type) {
      var w = winOf(type, t.dow);
      var cap = type === 'hadir' ? 'Hadir' : 'Pulang';
      $(type + 'Win').textContent = w ? 'Jam absen hari ini: ' + fmt(w.start) + ' - ' + fmt(w.end) + ' WIB' : 'Tidak ada jam absen hari ini';
      var st = w ? slotState(type, t) : { text: 'Libur', cls: '', can: false };
      var el = $(type + 'Stat');
      el.textContent = st.text;
      el.className = 'stat ' + st.cls;
      $('btn' + cap).disabled = !st.can;
    });
  }

  function doAbsen(type) {
    var t = wib(new Date());
    if (!slotState(type, t).can) { tick(); return; }
    var rec = records[t.key] || {};
    rec[type] = pad(t.h) + ':' + pad(t.mi) + ':' + pad(t.s);
    records[t.key] = rec;
    save('absen_rec', records);
    cancelSlots(t, type === 'hadir' ? [1, 2] : [3, 4]);
    tick();
    renderHist();
  }

  function renderHist() {
    var t = wib(new Date()), html = '';
    for (var i = 0; i < 14; i++) {
      var u = new Date(Date.UTC(t.y, t.m - 1, t.d - i));
      var key = u.toISOString().slice(0, 10), dow = u.getUTCDay();
      var lib = holidayName(key, dow), r = records[key] || {}, info;
      if (lib) info = 'Libur';
      else if (r.hadir || r.pulang) info = 'Hadir ' + (r.hadir || '-') + ' / Pulang ' + (r.pulang || '-');
      else info = i === 0 ? 'Belum absen' : 'Tidak ada catatan';
      html += '<div class="h"><span>' + HARI[dow] + ', ' + u.getUTCDate() + ' ' + BULAN[u.getUTCMonth()].slice(0, 3) + '</span><span>' + info + '</span></div>';
    }
    $('hist').innerHTML = html;
  }

  function renderLibur() {
    custom.sort();
    $('liburList').innerHTML = custom.map(function (k) {
      return '<div class="h"><span>' + k + '</span><button class="x" data-del="' + k + '">&times;</button></div>';
    }).join('');
    var t = wib(new Date());
    $('liburNote').textContent = 'Tanggal merah resmi sudah terisi sampai ' + LIBUR_SAMPAI + '.' +
      (t.y > LIBUR_SAMPAI ? ' Daftar perlu diperbarui, tambahkan manual di sini.' : ' Tambahkan libur lain (mis. libur daerah) di sini.');
  }

  // ---- alarm / notifikasi ----
  var LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
  function nid(key, slot) { return (+key.replace(/-/g, '').slice(2)) * 10 + slot; }

  function cancelSlots(t, slots) {
    if (!LN) return;
    LN.cancel({ notifications: slots.map(function (s) { return { id: nid(t.key, s) }; }) }).catch(function () {});
  }

  async function reschedule(info) {
    if (!LN) { $('alarmInfo').textContent = 'Alarm hanya aktif di aplikasi Android (APK).'; return; }
    try {
      var pend = await LN.getPending();
      if (pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(function (n) { return { id: n.id }; }) });
      var t = wib(new Date()), now = Date.now(), list = [];
      for (var i = 0; i < 45; i++) {
        var u = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
        var key = u.toISOString().slice(0, 10), dow = u.getUTCDay();
        if (holidayName(key, dow)) continue;
        var rec = records[key] || {};
        [['hadir', 1], ['pulang', 3]].forEach(function (p) {
          var type = p[0], slot = p[1], w = winOf(type, dow);
          if (!w || rec[type]) return;
          var nama = type === 'hadir' ? 'Hadir' : 'Pulang';
          var at1 = u.getTime() + (w.start * 60 - 7 * 3600) * 1000;
          var at2 = u.getTime() + ((w.end - 10) * 60 - 7 * 3600) * 1000;
          if (at1 > now + 2000) list.push({ id: nid(key, slot), title: 'Waktunya Absen ' + nama, body: 'Absen ' + nama.toLowerCase() + ' dibuka sekarang sampai ' + fmt(w.end) + ' WIB.', schedule: { at: new Date(at1), allowWhileIdle: true }, channelId: 'absen' });
          if (at2 > now + 2000) list.push({ id: nid(key, slot + 1), title: 'Absen ' + nama + ' Segera Ditutup', body: 'Tersisa 10 menit. Tutup pukul ' + fmt(w.end) + ' WIB.', schedule: { at: new Date(at2), allowWhileIdle: true }, channelId: 'absen' });
        });
      }
      if (list.length) await LN.schedule({ notifications: list });
      $('alarmInfo').textContent = list.length + ' alarm terjadwal untuk 45 hari ke depan. Buka aplikasi minimal sebulan sekali agar jadwal diperbarui.';
    } catch (e) {
      $('alarmInfo').textContent = 'Alarm belum aktif. Tekan tombol di bawah dan izinkan notifikasi.';
    }
  }

  async function aktifkanAlarm() {
    if (!LN) { reschedule(); return; }
    try { await LN.requestPermissions(); } catch (e) {}
    try { await LN.createChannel({ id: 'absen', name: 'Alarm Absensi', description: 'Pengingat jam absen', importance: 5, visibility: 1, vibration: true, lights: true }); } catch (e) {}
    try {
      var s = await LN.checkExactNotificationSetting();
      if (s.exact_alarm !== 'granted') await LN.changeExactNotificationSetting();
    } catch (e) {}
    await reschedule();
  }

  // ---- event ----
  $('btnHadir').addEventListener('click', function () { doAbsen('hadir'); });
  $('btnPulang').addEventListener('click', function () { doAbsen('pulang'); });
  $('btnAlarm').addEventListener('click', aktifkanAlarm);
  $('btnAddLibur').addEventListener('click', function () {
    var v = $('inLibur').value;
    if (v && custom.indexOf(v) < 0) { custom.push(v); save('absen_libur', custom); renderLibur(); renderHist(); reschedule(); tick(); }
    $('inLibur').value = '';
  });
  $('liburList').addEventListener('click', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-del');
    if (k) { custom = custom.filter(function (x) { return x !== k; }); save('absen_libur', custom); renderLibur(); renderHist(); reschedule(); tick(); }
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tick(); renderHist(); reschedule(); } });

  tick(); renderHist(); renderLibur();
  setInterval(tick, 1000);
  (async function () {
    if (LN) { try { await LN.createChannel({ id: 'absen', name: 'Alarm Absensi', description: 'Pengingat jam absen', importance: 5, visibility: 1, vibration: true, lights: true }); } catch (e) {} }
    reschedule();
  })();
})();
