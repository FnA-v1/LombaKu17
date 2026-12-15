/* LombaKu - skrip bersama */

const MENU = [
  { id: 'beranda', label: 'Beranda', icon: '🏠', href: 'beranda.html' },
  { id: 'peserta', label: 'Peserta', icon: '👥', href: 'peserta.html' },
  { id: 'kelola', label: 'Kelola Lomba', icon: '🏆', href: 'kelola-lomba.html' },
  { id: 'finalis', label: 'Atur Finalis', icon: '⭐', href: 'atur-finalis.html' },
  { id: 'galeri', label: 'Galeri', icon: '🖼️', href: 'galeri.html' },
  { id: 'profil', label: 'Profil', icon: '👤', href: 'profil.html' },
];

const PAGE_TITLES = {
  beranda: ['Beranda', 'Ringkasan aktivitas lomba'],
  peserta: ['Peserta', 'Daftar peserta terdaftar'],
  kelola: ['Kelola Lomba', 'Tambah dan ubah data lomba'],
  finalis: ['Atur Finalis', 'Tentukan peserta yang lolos ke final'],
  galeri: ['Galeri', 'Dokumentasi kegiatan lomba'],
  profil: ['Profil', 'Informasi akun admin'],
};

/* ---------- Penyimpanan sederhana (localStorage) ---------- */
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('lombaku_' + key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('lombaku_' + key, JSON.stringify(value)); } catch (e) {}
  },
};

/* ---------- Data contoh ---------- */
const DEFAULT_LOMBA = [
  { id: 1, nama: 'Lomba Desain Poster', kategori: 'Desain', tanggal: '2026-12-20', kuota: 50, status: 'Dibuka' },
  { id: 2, nama: 'Lomba Cerdas Cermat', kategori: 'Akademik', tanggal: '2026-12-28', kuota: 30, status: 'Dibuka' },
  { id: 3, nama: 'Lomba Fotografi', kategori: 'Seni', tanggal: '2027-01-10', kuota: 40, status: 'Ditutup' },
];

const DEFAULT_PESERTA = [
  { id: 1, nama: 'Andi Pratama', sekolah: 'SMAN 1 Tasikmalaya', lomba: 'Lomba Desain Poster', status: 'Terverifikasi' },
  { id: 2, nama: 'Siti Nurhaliza', sekolah: 'SMAN 2 Tasikmalaya', lomba: 'Lomba Cerdas Cermat', status: 'Terverifikasi' },
  { id: 3, nama: 'Budi Santoso', sekolah: 'SMK Negeri 1', lomba: 'Lomba Fotografi', status: 'Menunggu' },
  { id: 4, nama: 'Dewi Lestari', sekolah: 'SMAN 3 Tasikmalaya', lomba: 'Lomba Desain Poster', status: 'Terverifikasi' },
  { id: 5, nama: 'Rizky Ramadhan', sekolah: 'MAN 1 Tasikmalaya', lomba: 'Lomba Cerdas Cermat', status: 'Ditolak' },
  { id: 6, nama: 'Nadia Putri', sekolah: 'SMAN 1 Singaparna', lomba: 'Lomba Fotografi', status: 'Terverifikasi' },
  { id: 7, nama: 'Fajar Nugraha', sekolah: 'SMK Negeri 2', lomba: 'Lomba Desain Poster', status: 'Menunggu' },
  { id: 8, nama: 'Maya Anggraini', sekolah: 'SMAN 4 Tasikmalaya', lomba: 'Lomba Cerdas Cermat', status: 'Terverifikasi' },
];

const lombaList = () => store.get('lomba', DEFAULT_LOMBA);
const pesertaList = () => store.get('peserta', DEFAULT_PESERTA);

/* ---------- Util ---------- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}
function badgeFor(status) {
  const map = { Terverifikasi: 'green', Dibuka: 'green', Menunggu: 'yellow', Ditutup: 'red', Ditolak: 'red' };
  return `<span class="badge ${map[status] || 'yellow'}">${esc(status)}</span>`;
}
function formatTanggal(iso) {
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

/* ---------- Layout (sidebar + topbar) ---------- */
function renderLayout(pageId) {
  const root = document.getElementById('app');
  if (!root) return;
  if (store.get('login', false) !== true) { location.href = 'index.html'; return; }

  const admin = store.get('admin', { nama: 'Admin LombaKu', email: 'admin@lombaku.id', telp: '0812-3456-7890', instansi: 'Panitia LombaKu' });
  const [title, sub] = PAGE_TITLES[pageId];
  const initial = admin.nama.trim().charAt(0).toUpperCase();
  const body = root.innerHTML;

  root.innerHTML = `
    <div class="app">
      <aside class="sidebar">
        <div class="brand">Lomba<b>Ku</b><span> Admin</span></div>
        <nav class="nav">
          ${MENU.map((m) => `<a href="${m.href}" class="${m.id === pageId ? 'active' : ''}"><span class="ico">${m.icon}</span><span class="txt">${m.label}</span></a>`).join('')}
        </nav>
        <button class="logout" id="btn-logout">⎋ <span class="txt">Keluar</span></button>
      </aside>
      <div class="main">
        <header class="topbar">
          <div><h1>${title}</h1><div class="sub">${sub}</div></div>
          <div class="user-chip"><span>${esc(admin.nama)}</span><div class="avatar">${esc(initial)}</div></div>
        </header>
        <section class="content">${body}</section>
      </div>
    </div>`;

  document.getElementById('btn-logout').addEventListener('click', () => {
    store.set('login', false);
    location.href = 'index.html';
  });
}

/* ---------- Halaman: Login ---------- */
function initLogin() {
  if (store.get('login', false) === true) { location.href = 'beranda.html'; return; }
  const form = document.getElementById('login-form');
  const err = document.getElementById('login-err');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const pass = form.password.value;
    if (email === 'admin@lombaku.id' && pass === 'admin123') {
      store.set('login', true);
      location.href = 'beranda.html';
    } else {
      err.style.display = 'block';
    }
  });
}

/* ---------- Halaman: Beranda ---------- */
function initBeranda() {
  const lomba = lombaList();
  const peserta = pesertaList();
  document.getElementById('st-lomba').textContent = lomba.length;
  document.getElementById('st-peserta').textContent = peserta.length;
  document.getElementById('st-verif').textContent = peserta.filter((p) => p.status === 'Terverifikasi').length;
  document.getElementById('st-final').textContent = Object.values(store.get('finalis', {})).reduce((n, arr) => n + arr.length, 0);

  document.getElementById('lomba-berjalan').innerHTML = lomba
    .filter((l) => l.status === 'Dibuka')
    .map((l) => `<div class="list-item"><div><b>${esc(l.nama)}</b><div class="meta">${formatTanggal(l.tanggal)} · ${esc(l.kategori)}</div></div>${badgeFor(l.status)}</div>`)
    .join('') || '<p class="meta">Belum ada lomba yang dibuka.</p>';

  document.getElementById('peserta-terbaru').innerHTML = peserta
    .slice(-4).reverse()
    .map((p) => `<div class="list-item"><div><b>${esc(p.nama)}</b><div class="meta">${esc(p.lomba)}</div></div>${badgeFor(p.status)}</div>`)
    .join('');
}

/* ---------- Halaman: Peserta ---------- */
function initPeserta() {
  const tbody = document.getElementById('tbody');
  const q = document.getElementById('q');
  const filter = document.getElementById('filter');
  let data = pesertaList();

  function draw() {
    const kw = q.value.toLowerCase();
    const st = filter.value;
    const rows = data.filter((p) => (st === '' || p.status === st) && (p.nama + p.sekolah + p.lomba).toLowerCase().includes(kw));
    tbody.innerHTML = rows.map((p, i) => `
      <tr>
        <td>${i + 1}</td><td><b>${esc(p.nama)}</b></td><td>${esc(p.sekolah)}</td><td>${esc(p.lomba)}</td>
        <td>${badgeFor(p.status)}</td>
        <td>
          <button class="btn sm outline" data-act="verif" data-id="${p.id}">Verifikasi</button>
          <button class="btn sm outline" data-act="hapus" data-id="${p.id}">Hapus</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;color:#999">Tidak ada data</td></tr>';
    document.getElementById('total').textContent = rows.length + ' peserta';
  }

  tbody.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const id = Number(b.dataset.id);
    if (b.dataset.act === 'verif') {
      data = data.map((p) => (p.id === id ? { ...p, status: 'Terverifikasi' } : p));
      toast('Peserta diverifikasi');
    } else if (b.dataset.act === 'hapus' && confirm('Hapus peserta ini?')) {
      data = data.filter((p) => p.id !== id);
      toast('Peserta dihapus');
    }
    store.set('peserta', data);
    draw();
  });
  q.addEventListener('input', draw);
  filter.addEventListener('change', draw);

  document.getElementById('btn-export').addEventListener('click', () => {
    const csv = ['Nama,Sekolah,Lomba,Status', ...data.map((p) => [p.nama, p.sekolah, p.lomba, p.status].map((v) => `"${v}"`).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'peserta-lombaku.csv';
    a.click();
  });
  draw();
}

/* ---------- Halaman: Kelola Lomba ---------- */
function initKelola() {
  let data = lombaList();
  const tbody = document.getElementById('tbody');
  const modal = document.getElementById('modal');
  const form = document.getElementById('form-lomba');
  let editId = null;

  function draw() {
    tbody.innerHTML = data.map((l) => `
      <tr>
        <td><b>${esc(l.nama)}</b></td><td>${esc(l.kategori)}</td><td>${formatTanggal(l.tanggal)}</td><td>${l.kuota}</td>
        <td>${badgeFor(l.status)}</td>
        <td>
          <button class="btn sm outline" data-act="edit" data-id="${l.id}">Ubah</button>
          <button class="btn sm outline" data-act="hapus" data-id="${l.id}">Hapus</button>
        </td>
      </tr>`).join('');
  }
  function open(item) {
    editId = item ? item.id : null;
    document.getElementById('modal-title').textContent = item ? 'Ubah Lomba' : 'Tambah Lomba';
    form.nama.value = item ? item.nama : '';
    form.kategori.value = item ? item.kategori : 'Akademik';
    form.tanggal.value = item ? item.tanggal : '';
    form.kuota.value = item ? item.kuota : 30;
    form.status.value = item ? item.status : 'Dibuka';
    modal.classList.add('show');
  }
  const close = () => modal.classList.remove('show');

  document.getElementById('btn-tambah').addEventListener('click', () => open(null));
  document.getElementById('btn-batal').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

  tbody.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const id = Number(b.dataset.id);
    if (b.dataset.act === 'edit') open(data.find((l) => l.id === id));
    if (b.dataset.act === 'hapus' && confirm('Hapus lomba ini?')) {
      data = data.filter((l) => l.id !== id);
      store.set('lomba', data); draw(); toast('Lomba dihapus');
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const item = { nama: form.nama.value.trim(), kategori: form.kategori.value, tanggal: form.tanggal.value, kuota: Number(form.kuota.value), status: form.status.value };
    if (editId) data = data.map((l) => (l.id === editId ? { ...l, ...item } : l));
    else data.push({ id: Date.now(), ...item });
    store.set('lomba', data);
    close(); draw(); toast('Data lomba disimpan');
  });
  draw();
}

/* ---------- Halaman: Atur Finalis ---------- */
function initFinalis() {
  const lomba = lombaList();
  const peserta = pesertaList().filter((p) => p.status === 'Terverifikasi');
  let finalis = store.get('finalis', {});
  const wrap = document.getElementById('finalis-wrap');

  function draw() {
    wrap.innerHTML = lomba.map((l) => {
      const pes = peserta.filter((p) => p.lomba === l.nama);
      const picked = finalis[l.id] || [];
      return `
        <div class="finalis-box">
          <header><b>${esc(l.nama)}</b><span class="meta">${picked.length} finalis dari ${pes.length} peserta</span></header>
          ${pes.map((p) => `
            <div class="finalis-row">
              <span>${esc(p.nama)} <span class="meta">· ${esc(p.sekolah)}</span></span>
              <label class="switch"><input type="checkbox" data-lomba="${l.id}" data-peserta="${p.id}" ${picked.includes(p.id) ? 'checked' : ''}><span class="slider"></span></label>
            </div>`).join('') || '<p class="meta">Belum ada peserta terverifikasi.</p>'}
        </div>`;
    }).join('');
  }

  wrap.addEventListener('change', (e) => {
    const c = e.target;
    const lid = c.dataset.lomba; const pid = Number(c.dataset.peserta);
    const arr = new Set(finalis[lid] || []);
    c.checked ? arr.add(pid) : arr.delete(pid);
    finalis[lid] = [...arr];
    draw();
  });
  document.getElementById('btn-simpan').addEventListener('click', () => {
    store.set('finalis', finalis);
    toast('Daftar finalis disimpan');
  });
  draw();
}

/* ---------- Halaman: Galeri ---------- */
function initGaleri() {
  let foto = store.get('galeri', []);
  const grid = document.getElementById('gallery');
  const input = document.getElementById('file-input');

  function draw() {
    const placeholders = Math.max(0, 8 - foto.length);
    grid.innerHTML =
      foto.map((f, i) => `<div class="photo"><img src="${f.src}" alt=""><div class="cap">${esc(f.nama)}</div><button class="del" data-i="${i}" title="Hapus">×</button></div>`).join('') +
      Array.from({ length: placeholders }, () => '<div class="photo">Belum ada foto</div>').join('');
  }
  document.getElementById('btn-upload').addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    [...input.files].forEach((file) => {
      const r = new FileReader();
      r.onload = () => {
        foto.push({ nama: file.name, src: r.result });
        try { store.set('galeri', foto); } catch (e) {}
        draw();
      };
      r.readAsDataURL(file);
    });
    toast('Foto ditambahkan');
    input.value = '';
  });
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.del');
    if (!b) return;
    foto.splice(Number(b.dataset.i), 1);
    store.set('galeri', foto);
    draw();
  });
  draw();
}

/* ---------- Halaman: Profil ---------- */
function initProfil() {
  const admin = store.get('admin', { nama: 'Admin LombaKu', email: 'admin@lombaku.id', telp: '0812-3456-7890', instansi: 'Panitia LombaKu' });
  const form = document.getElementById('form-profil');
  Object.keys(admin).forEach((k) => { if (form[k]) form[k].value = admin[k]; });
  document.getElementById('big-avatar').textContent = admin.nama.trim().charAt(0).toUpperCase();
  document.getElementById('side-nama').textContent = admin.nama;
  document.getElementById('side-email').textContent = admin.email;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    store.set('admin', { nama: form.nama.value.trim(), email: form.email.value.trim(), telp: form.telp.value.trim(), instansi: form.instansi.value.trim() });
    toast('Profil diperbarui');
    setTimeout(() => location.reload(), 600);
  });
}

/* ---------- Router ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page === 'login') return initLogin();
  renderLayout(page);
  const init = { beranda: initBeranda, peserta: initPeserta, kelola: initKelola, finalis: initFinalis, galeri: initGaleri, profil: initProfil }[page];
  if (init) init();
});
