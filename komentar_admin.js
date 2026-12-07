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

  // ===== Moderasi Komentar =====
  let filter = 'all';
  let query = '';

  const STATUS = { pending: 'Perlu Tinjauan', approved: 'Disetujui', hidden: 'Disembunyikan' };
  const COLOR = { 'Perlu Tinjauan': 'warning', Disetujui: 'success', Disembunyikan: 'secondary' };

  const btn = (action, id, icon, title, cls) =>
    `<button type="button" class="btn btn-sm ${cls}" data-action="${action}" data-id="${id}" title="${title}" aria-label="${title}"><i class="bi bi-${icon}"></i></button>`;

  const render = () => {
    const rows = comments.filter(c => (filter === 'all' || c.status === STATUS[filter]) &&
      (c.text + ' ' + c.author).toLowerCase().includes(query.toLowerCase()));

    $('adminCommentTableBody').innerHTML = rows.length ? rows.map(c => `<tr>
      <td><div>${c.text}</div><div class="small text-muted">${c.author}</div></td>
      <td class="small">${threadTitle(c.thread)}</td>
      <td class="small">${c.reason || '-'}</td>
      <td><span class="badge text-bg-${COLOR[c.status]}">${c.status}</span></td>
      <td class="text-end"><div class="btn-group">
        ${c.status !== 'Disetujui' ? btn('approve', c.id, 'check-lg', 'Setujui komentar', 'btn-outline-success') : ''}
        ${c.status !== 'Disembunyikan' ? btn('hide', c.id, 'eye-slash', 'Sembunyikan komentar', 'btn-outline-warning') : ''}
        ${btn('delete', c.id, 'trash', 'Hapus komentar', 'btn-outline-danger')}
      </div></td>
    </tr>`).join('')
      : '<tr><td colspan="5" class="text-center text-muted py-4">Tidak ada komentar yang sesuai.</td></tr>';
  };

  const setStatus = (c, status, action) => {
    c.status = status;
    if (status === 'Disetujui') c.reason = '';
    addLog('moderasi', action, 'Komentar ' + c.author);
    render();
    toast(action + ' berhasil.');
  };

  $('commentSearchInput').addEventListener('input', e => { query = e.target.value; render(); });
  $('commentStatusFilter').addEventListener('change', e => { filter = e.target.value; render(); });

  $('adminCommentTableBody').addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const c = comments.find(x => x.id === Number(b.dataset.id));

    if (b.dataset.action === 'approve') setStatus(c, 'Disetujui', 'Setujui Komentar');
    else if (b.dataset.action === 'hide') setStatus(c, 'Disembunyikan', 'Sembunyikan Komentar');
    else confirmDelete(`Hapus komentar dari ${c.author}?`, () => {
      comments = comments.filter(x => x !== c);
      addLog('moderasi', 'Hapus Komentar', 'Komentar ' + c.author);
      render();
      toast('Komentar berhasil dihapus.');
    });
  });

  render();

  refreshKpi();
})();
