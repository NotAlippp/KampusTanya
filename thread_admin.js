(() => {
  'use strict';
  const $ = id => document.getElementById(id);

  // ===== Data contoh (disimpan di memori, kembali ke awal saat halaman dimuat ulang) =====
  let categories = [
    { id: 1, name: 'Algoritma & Pemrograman', desc: 'Struktur data, algoritma, dan dasar pemrograman.', active: true },
    { id: 2, name: 'Basis Data & SQL', desc: 'Perancangan basis data dan query SQL.', active: true },
    { id: 3, name: 'Skripsi & Riset', desc: 'Proposal, metodologi, dan penulisan skripsi.', active: true },
    { id: 4, name: 'Beasiswa & Lomba', desc: 'Informasi beasiswa dan kompetisi mahasiswa.', active: false }
  ];
  let threads = [
    { id: 1, title: 'Perbedaan LEFT JOIN dan subquery pada query nilai', author: 'Alif Firdausi Ahla', category: 'Basis Data & SQL', status: 'Disematkan' },
    { id: 2, title: 'Tips menentukan rumusan masalah skripsi', author: 'Nadia Kusuma', category: 'Skripsi & Riset', status: 'Aktif' },
    { id: 3, title: 'Kenapa rekursi Fibonacci lambat untuk n > 40?', author: 'Dimas Wijaya', category: 'Algoritma & Pemrograman', status: 'Aktif' },
    { id: 4, title: 'Jadwal pendaftaran asisten praktikum', author: 'Siti Aminah', category: 'Algoritma & Pemrograman', status: 'Dikunci' }
  ];
  let comments = [
    { id: 1, thread: 1, author: 'Nadia Kusuma', text: 'LEFT JOIN lebih disarankan karena optimizer lebih mudah memakai indeks.', reason: '', status: 'Disetujui' },
    { id: 2, thread: 2, author: 'Anonim', text: 'Butuh jasa joki skripsi? Hubungi nomor di profil saya.', reason: 'Spam atau promosi tidak relevan', status: 'Perlu Tinjauan' },
    { id: 3, thread: 3, author: 'Bagus Santoso', text: 'Gitu aja nggak bisa, belajar lagi sana.', reason: 'Bahasa tidak sopan atau menyerang', status: 'Perlu Tinjauan' },
    { id: 4, thread: 3, author: 'Dimas Wijaya', text: 'Penyebabnya cabang rekursi tumbuh eksponensial O(2^n).', reason: '', status: 'Disetujui' }
  ];
  const logs = [
    { time: '06 Des 2026, 16.20', type: 'thread', action: 'Kunci Thread', desc: 'Jadwal pendaftaran asisten praktikum' },
    { time: '06 Des 2026, 15.05', type: 'moderasi', action: 'Setujui Komentar', desc: 'Komentar Nadia Kusuma pada thread LEFT JOIN' },
    { time: '05 Des 2026, 10.30', type: 'kategori', action: 'Nonaktifkan Kategori', desc: 'Beasiswa & Lomba' },
    { time: '05 Des 2026, 09.10', type: 'thread', action: 'Sematkan Thread', desc: 'Perbedaan LEFT JOIN dan subquery pada query nilai' }
  ];

  // ===== Fungsi bantu =====
  const refreshKpi = () => {
    $('kpiTotalThreads').textContent = threads.length;
    $('kpiPinnedThreads').textContent = threads.filter(t => t.status === 'Disematkan').length + ' disematkan';
    $('kpiPendingComments').textContent = comments.filter(c => c.status === 'Perlu Tinjauan').length;
    $('kpiTotalComments').textContent = 'dari ' + comments.length + ' total komentar';
    $('kpiActiveCategories').textContent = categories.filter(c => c.active).length;
    $('kpiTotalCategories').textContent = 'dari ' + categories.length + ' total kategori';
    $('kpiTotalLogs').textContent = logs.length;
  };

  const addLog = (type, action, desc) => {
    logs.unshift({ time: new Date().toLocaleString('id-ID'), type, action, desc });
    refreshKpi();
  };

  const toast = msg => {
    $('adminToastMessage').textContent = msg;
    bootstrap.Toast.getOrCreateInstance($('adminToast')).show();
  };

  const threadTitle = id => (threads.find(t => t.id === id) || { title: '(thread dihapus)' }).title;
  $('adminLogoutBtn').addEventListener('click', () => { location.href = 'login.html'; });

  // Modal konfirmasi hapus
  let onConfirm = null;
  const confirmDelete = (message, fn) => {
    $('confirmDeleteMessage').textContent = message;
    onConfirm = fn;
    bootstrap.Modal.getOrCreateInstance($('confirmDeleteModal')).show();
  };
  $('confirmDeleteExecuteBtn').addEventListener('click', () => {
    bootstrap.Modal.getOrCreateInstance($('confirmDeleteModal')).hide();
    onConfirm();
  });

  // ===== Manajemen Thread =====
  let filter = 'all';
  let query = '';

  const isReported = t => comments.some(c => c.thread === t.id && c.status === 'Perlu Tinjauan');
  const FILTERS = {
    all: () => true,
    active: t => t.status === 'Aktif',
    pinned: t => t.status === 'Disematkan',
    locked: t => t.status === 'Dikunci',
    reported: isReported
  };
  const COLOR = { Aktif: 'success', Disematkan: 'info', Dikunci: 'warning' };

  const btn = (action, id, icon, title, cls) =>
    `<button type="button" class="btn btn-sm ${cls}" data-action="${action}" data-id="${id}" title="${title}" aria-label="${title}"><i class="bi bi-${icon}"></i></button>`;

  const render = () => {
    const rows = threads.filter(t => FILTERS[filter](t) &&
      (t.title + ' ' + t.author).toLowerCase().includes(query.toLowerCase()));

    $('adminThreadTableBody').innerHTML = rows.length ? rows.map(t => `<tr>
      <td><div class="fw-semibold">${t.title}</div><div class="small text-muted">${t.author}</div></td>
      <td>
        <select class="form-select form-select-sm" data-category-for="${t.id}" aria-label="Kategori thread">
          ${categories.map(c => `<option${c.name === t.category ? ' selected' : ''}>${c.name}</option>`).join('')}
        </select>
      </td>
      <td class="text-end">${comments.filter(c => c.thread === t.id).length}</td>
      <td>
        <span class="badge text-bg-${COLOR[t.status]}">${t.status}</span>
        ${isReported(t) ? '<span class="badge text-bg-danger">Dilaporkan</span>' : ''}
      </td>
      <td class="text-end"><div class="btn-group">
        ${btn('view', t.id, 'eye', 'Lihat detail', 'btn-outline-secondary')}
        ${btn('pin', t.id, 'pin-angle', 'Sematkan / lepas sematan', 'btn-outline-info')}
        ${btn('lock', t.id, 'lock', 'Kunci / buka kunci', 'btn-outline-warning')}
        ${btn('delete', t.id, 'trash', 'Hapus thread', 'btn-outline-danger')}
      </div></td>
    </tr>`).join('')
      : '<tr><td colspan="5" class="text-center text-muted py-4">Tidak ada thread yang sesuai.</td></tr>';
  };

  // Ubah status Disematkan/Dikunci <-> Aktif
  const toggleStatus = (t, status, onText, offText) => {
    t.status = t.status === status ? 'Aktif' : status;
    const action = t.status === status ? onText : offText;
    addLog('thread', action, t.title);
    render();
    toast(action + ' berhasil.');
  };

  $('threadSearchInput').addEventListener('input', e => { query = e.target.value; render(); });
  $('threadStatusFilter').addEventListener('change', e => { filter = e.target.value; render(); });

  $('adminThreadTableBody').addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const t = threads.find(x => x.id === Number(b.dataset.id));

    if (b.dataset.action === 'view') {
      $('previewThreadModalBody').innerHTML = `
        <h5>${t.title}</h5>
        <p class="text-muted mb-2">Ditulis oleh ${t.author} &middot; ${t.category}</p>
        <p class="mb-0">Status: <strong>${t.status}</strong> &middot; ${comments.filter(c => c.thread === t.id).length} komentar</p>`;
      bootstrap.Modal.getOrCreateInstance($('previewThreadModal')).show();
    } else if (b.dataset.action === 'pin') {
      toggleStatus(t, 'Disematkan', 'Sematkan Thread', 'Lepas Sematan');
    } else if (b.dataset.action === 'lock') {
      toggleStatus(t, 'Dikunci', 'Kunci Thread', 'Buka Kunci');
    } else {
      confirmDelete(`Hapus thread "${t.title}" beserta komentarnya?`, () => {
        threads = threads.filter(x => x !== t);
        comments = comments.filter(c => c.thread !== t.id);
        addLog('thread', 'Hapus Thread', t.title);
        render();
        toast('Thread berhasil dihapus.');
      });
    }
  });

  // Pindah kategori lewat dropdown di tabel
  $('adminThreadTableBody').addEventListener('change', e => {
    const t = threads.find(x => x.id === Number(e.target.dataset.categoryFor));
    t.category = e.target.value;
    addLog('thread', 'Pindah Kategori', t.title + ' → ' + t.category);
    toast('Kategori thread diperbarui.');
  });

  render();

  refreshKpi();
})();
