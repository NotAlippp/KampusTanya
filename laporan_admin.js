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

  // ===== Laporan Aktivitas =====
  let type = 'all';
  let query = '';
  const COLOR = { thread: 'primary', moderasi: 'warning', kategori: 'info' };

  const renderDistribution = () => {
    $('categoryDistributionContainer').innerHTML = categories.map(c => {
      const n = threads.filter(t => t.category === c.name).length;
      const pct = threads.length ? Math.round((n / threads.length) * 100) : 0;
      return `<div class="mb-3">
        <div class="d-flex justify-content-between small mb-1"><span>${c.name}</span><span class="text-muted">${n} thread (${pct}%)</span></div>
        <div class="progress" role="progressbar" aria-label="${c.name}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar" style="width: ${pct}%"></div>
        </div></div>`;
    }).join('');
  };

  const renderLogs = () => {
    const rows = logs.filter(l => (type === 'all' || l.type === type) &&
      (l.action + ' ' + l.desc).toLowerCase().includes(query.toLowerCase()));

    $('activityLogTableBody').innerHTML = rows.length ? rows.map(l => `<tr>
      <td class="small text-nowrap">${l.time}</td>
      <td><span class="badge text-bg-${COLOR[l.type]} text-capitalize">${l.type}</span></td>
      <td class="fw-semibold">${l.action}</td>
      <td class="small">${l.desc}</td>
    </tr>`).join('')
      : '<tr><td colspan="4" class="text-center text-muted py-4">Belum ada catatan aktivitas yang sesuai.</td></tr>';
  };

  $('logSearchInput').addEventListener('input', e => { query = e.target.value; renderLogs(); });
  $('logTypeFilter').addEventListener('change', e => { type = e.target.value; renderLogs(); });

  renderDistribution();
  renderLogs();

  refreshKpi();
})();
