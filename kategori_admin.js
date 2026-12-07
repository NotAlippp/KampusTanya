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

  // ===== Manajemen Kategori =====
  const nameInput = $('categoryNameInput');
  const descInput = $('categoryDescInput');
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const threadCount = c => threads.filter(t => t.category === c.name).length;

  const btn = (action, id, icon, title, cls) =>
    `<button type="button" class="btn btn-sm ${cls}" data-action="${action}" data-id="${id}" title="${title}" aria-label="${title}"><i class="bi bi-${icon}"></i></button>`;

  const render = () => {
    $('categoryCountLabel').textContent = categories.length + ' kategori';
    $('adminCategoryTableBody').innerHTML = categories.length ? categories.map(c => `<tr>
      <td><div class="fw-semibold">${esc(c.name)}</div><div class="small text-muted">${esc(c.desc)}</div></td>
      <td class="text-end">${threadCount(c)}</td>
      <td><span class="badge text-bg-${c.active ? 'success' : 'secondary'}">${c.active ? 'Aktif' : 'Nonaktif'}</span></td>
      <td class="text-end"><div class="btn-group">
        ${btn('edit', c.id, 'pencil-square', 'Ubah kategori', 'btn-outline-primary')}
        ${btn('toggle', c.id, c.active ? 'toggle-on' : 'toggle-off', 'Aktifkan / nonaktifkan', 'btn-outline-secondary')}
        ${btn('delete', c.id, 'trash', 'Hapus kategori', 'btn-outline-danger')}
      </div></td>
    </tr>`).join('')
      : '<tr><td colspan="4" class="text-center text-muted py-4">Belum ada kategori.</td></tr>';
  };

  const resetForm = () => {
    $('categoryForm').reset();
    $('editingCategoryId').value = '';
    nameInput.classList.remove('is-invalid');
    descInput.classList.remove('is-invalid');
    $('categoryFormHeading').textContent = 'Tambah Kategori Baru';
    $('saveCategoryBtn').textContent = 'Simpan Kategori';
    $('cancelCategoryEditBtn').classList.add('d-none');
  };

  $('adminCategoryTableBody').addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const c = categories.find(x => x.id === Number(b.dataset.id));

    if (b.dataset.action === 'edit') {
      $('editingCategoryId').value = c.id;
      nameInput.value = c.name;
      descInput.value = c.desc;
      $('categoryFormHeading').textContent = 'Ubah Kategori';
      $('saveCategoryBtn').textContent = 'Perbarui Kategori';
      $('cancelCategoryEditBtn').classList.remove('d-none');
      nameInput.focus();
    } else if (b.dataset.action === 'toggle') {
      c.active = !c.active;
      const action = c.active ? 'Aktifkan Kategori' : 'Nonaktifkan Kategori';
      addLog('kategori', action, c.name);
      render();
      toast(action + ' berhasil.');
    } else if (threadCount(c)) {
      toast(`Kategori masih dipakai ${threadCount(c)} thread, tidak bisa dihapus.`);
    } else {
      confirmDelete(`Hapus kategori "${c.name}"?`, () => {
        categories = categories.filter(x => x !== c);
        addLog('kategori', 'Hapus Kategori', c.name);
        resetForm();
        render();
        toast('Kategori berhasil dihapus.');
      });
    }
  });

  $('cancelCategoryEditBtn').addEventListener('click', resetForm);

  $('categoryForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const desc = descInput.value.trim();
    const id = Number($('editingCategoryId').value);
    const duplicate = categories.some(c => c.id !== id && c.name.toLowerCase() === name.toLowerCase());

    $('categoryNameFeedback').textContent = name ? 'Nama kategori sudah digunakan.' : 'Nama kategori wajib diisi.';
    nameInput.classList.toggle('is-invalid', !name || duplicate);
    descInput.classList.toggle('is-invalid', !desc);
    if (!name || duplicate || !desc) return;

    if (id) {
      const c = categories.find(x => x.id === id);
      threads.forEach(t => { if (t.category === c.name) t.category = name; });  // ikutkan nama baru
      Object.assign(c, { name, desc });
      addLog('kategori', 'Ubah Kategori', name);
      toast('Kategori berhasil diperbarui.');
    } else {
      categories.push({ id: Date.now(), name, desc, active: true });
      addLog('kategori', 'Tambah Kategori', name);
      toast('Kategori baru berhasil ditambahkan.');
    }
    resetForm();
    render();
  });

  render();

  refreshKpi();
})();
