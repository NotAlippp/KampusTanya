(() => {
  'use strict';

  const KEY = 'kampustanya:data';

  // Data awal (seed). Dipakai saat belum ada data tersimpan di localStorage.
  const SEED = {
    currentUser: {
      name: 'Alif Firdausi Ahla',
      nrp: '3126500036',
      department: 'Departemen Teknik Informatika dan Komputer (DTIK)',
      program: 'D3 Teknik Informatika',
      cohortYear: '2026',
      bio: 'Mahasiswa D3 Teknik Informatika angkatan 2026 yang aktif berdiskusi seputar pemrograman, basis data, dan pengembangan web.'
    },
    categories: [
      { id: 'cat-1', name: 'Algoritma & Pemrograman' },
      { id: 'cat-2', name: 'Basis Data & SQL' },
      { id: 'cat-3', name: 'Skripsi & Riset' },
      { id: 'cat-4', name: 'Organisasi & Kampus' },
      { id: 'cat-5', name: 'Beasiswa & Lomba' }
    ],
    threads: [
      {
        id: 'thr-101',
        title: 'Perbedaan penggunaan LEFT JOIN dan subquery pada query nilai mahasiswa',
        content: 'Halo teman-teman, saat mengerjakan tugas Basis Data, dosen meminta daftar seluruh mahasiswa beserta nilai praktikumnya termasuk yang belum mengumpulkan tugas.\n\nLebih efisien memakai LEFT JOIN atau correlated subquery? Mohon penjelasannya terutama dari sisi performa.',
        categoryId: 'cat-2',
        authorName: 'Alif Firdausi Ahla',
        authorNrp: '3126500036',
        createdAt: '2 jam lalu',
        orderWeight: 5, upvotes: 14, isUpvoted: false, isPinned: true, isLocked: false
      },
      {
        id: 'thr-102',
        title: 'Tips menentukan rumusan masalah skripsi yang tidak terlalu luas',
        content: 'Saya sedang menyusun proposal BAB 1 untuk topik sistem rekomendasi mata kuliah pilihan. Dosen pembimbing menyarankan agar ruang lingkup dipersempit.\n\nAda saran metode pembatasan masalah yang umum diterima saat seminar proposal?',
        categoryId: 'cat-3',
        authorName: 'Nadia Kusuma',
        authorNrp: '3125100842',
        createdAt: '5 jam lalu',
        orderWeight: 4, upvotes: 22, isUpvoted: true, isPinned: false, isLocked: false
      },
      {
        id: 'thr-103',
        title: 'Kenapa rekursi Fibonacci tanpa memoization melambat drastis di n > 40?',
        content: 'Waktu praktikum Struktur Data saya mencoba menghitung Fibonacci(45) dengan fungsi rekursif biasa dan programnya memakan waktu hampir setengah menit. Apakah ini karena call stack atau perhitungan berulang?',
        categoryId: 'cat-1',
        authorName: 'Dimas Wijaya',
        authorNrp: '3126300215',
        createdAt: '1 hari lalu',
        orderWeight: 3, upvotes: 9, isUpvoted: false, isPinned: false, isLocked: false
      },
      {
        id: 'thr-104',
        title: 'Jadwal pendaftaran asisten praktikum semester genap 2026',
        content: 'Bagi rekan-rekan yang ingin mendaftar menjadi asisten laboratorium Pemrograman Web dan Jaringan Komputer, pendaftaran dibuka hingga Jumat pukul 16.00 WIB melalui portal akademik departemen.',
        categoryId: 'cat-4',
        authorName: 'Siti Aminah',
        authorNrp: '3124500731',
        createdAt: '2 hari lalu',
        orderWeight: 2, upvotes: 18, isUpvoted: false, isPinned: false, isLocked: true
      },
      {
        id: 'thr-105',
        title: 'Mencari anggota tim PKM-KC bidang teknologi pendidikan',
        content: 'Halo semua, kami sedang mencari 1 mahasiswa desain UI/UX atau sistem informasi untuk melengkapi tim PKM-KC tahun ini. Fokus proyek adalah alat bantu evaluasi tugas kuliah.',
        categoryId: 'cat-5',
        authorName: 'Bagus Santoso',
        authorNrp: '3127100978',
        createdAt: '3 hari lalu',
        orderWeight: 1, upvotes: 5, isUpvoted: false, isPinned: false, isLocked: false
      }
    ],
    comments: [
      {
        id: 'com-201', threadId: 'thr-101', authorName: 'Nadia Kusuma', authorNrp: '3125100842',
        content: 'Untuk kasus seperti itu, LEFT JOIN jauh lebih disarankan karena optimizer SQL lebih mudah memanfaatkan indeks dan tidak mengeksekusi query berulang untuk setiap baris.',
        createdAt: '1 jam lalu', reported: false, reportReason: ''
      },
      {
        id: 'com-202', threadId: 'thr-101', authorName: 'Alif Firdausi Ahla', authorNrp: '3126500036',
        content: 'Terima kasih penjelasannya! Saya sudah coba EXPLAIN dan benar eksekusinya jauh lebih cepat dengan LEFT JOIN.',
        createdAt: '45 menit lalu', reported: false, reportReason: ''
      },
      {
        id: 'com-203', threadId: 'thr-102', authorName: 'Dimas Wijaya', authorNrp: '3126300215',
        content: 'Coba batasi berdasarkan program studi dan satu semester tertentu, lalu tentukan metrik evaluasi yang spesifik seperti Precision@K.',
        createdAt: '3 jam lalu', reported: false, reportReason: ''
      },
      {
        id: 'com-204', threadId: 'thr-103', authorName: 'Bagus Santoso', authorNrp: '3127100978',
        content: 'Keduanya berpengaruh, tapi penyebab utama adalah cabang pohon rekursi yang tumbuh eksponensial O(2^n) karena nilai yang sama dihitung berkali-kali.',
        createdAt: '20 jam lalu', reported: false, reportReason: ''
      }
    ]
  };

  const $ = id => document.getElementById(id);
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ESC[c]);
  const fmt = s => esc(s).replace(/\n/g, '<br>');

  // Data dibagikan dengan profile.html lewat localStorage
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* abaikan */ }

  const state = {
    currentUser: saved.currentUser || SEED.currentUser,
    categories: SEED.categories,
    threads: saved.threads || SEED.threads,
    comments: saved.comments || SEED.comments,
    ui: { selectedCategoryId: 'all', searchQuery: '', selectedThreadId: null, reportingCommentId: null }
  };
  let nextOrder = Math.max(0, ...state.threads.map(t => t.orderWeight)) + 1;

  const save = () => {
    const { currentUser, categories, threads, comments } = state;
    try { localStorage.setItem(KEY, JSON.stringify({ currentUser, categories, threads, comments })); }
    catch (e) { /* penyimpanan penuh atau diblokir browser */ }
  };

  const showToast = msg => {
    $('userToastMessage').textContent = msg;
    if (window.bootstrap) bootstrap.Toast.getOrCreateInstance($('userToast')).show();
  };

  const showModal = (id, show) => {
    if (window.bootstrap) bootstrap.Modal.getOrCreateInstance($(id))[show ? 'show' : 'hide']();
  };

  const clearInvalid = ids => ids.forEach(id => $(id).classList.remove('is-invalid'));
  const categoryName = id => (state.categories.find(c => c.id === id) || {}).name || 'Umum';
  const findThread = id => state.threads.find(t => t.id === id);
  const commentsOf = threadId => state.comments.filter(c => c.threadId === threadId);
  const countBy = (list, nrp) => list.filter(x => x.authorNrp === nrp).length;

  // Disematkan di atas, selanjutnya urut terbaru
  const filteredThreads = () => {
    const q = state.ui.searchQuery.trim().toLowerCase();
    const cat = state.ui.selectedCategoryId;
    return state.threads
      .filter(t => (cat === 'all' || t.categoryId === cat) &&
        (!q || [t.title, t.content, t.authorName, categoryName(t.categoryId)].some(v => v.toLowerCase().includes(q))))
      .sort((a, b) => (b.isPinned - a.isPinned) || (b.orderWeight - a.orderWeight));
  };

  const renderSidebar = () => {
    const u = state.currentUser;
    $('navUserLabel').textContent = `${u.name} (${u.nrp})`;
    $('sidebarUserName').textContent = u.name;
    $('sidebarUserMeta').textContent = `${u.program} · Angkatan ${u.cohortYear}`;
    $('sidebarThreadCount').textContent = countBy(state.threads, u.nrp);
    $('sidebarCommentCount').textContent = countBy(state.comments, u.nrp);
  };

  const renderCategories = () => {
    const sel = state.ui.selectedCategoryId;
    const item = (id, name, count) => {
      const active = sel === id;
      return `<button type="button" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center ${active ? 'active' : ''}" data-category-id="${esc(id)}">` +
        `<span>${esc(name)}</span>` +
        `<span class="badge ${active ? 'text-bg-light' : 'text-bg-secondary'}">${count}</span></button>`;
    };
    $('categoryListGroup').innerHTML =
      item('all', 'Semua Topik', state.threads.length) +
      state.categories.map(c => item(c.id, c.name, state.threads.filter(t => t.categoryId === c.id).length)).join('');

    $('threadCategorySelect').innerHTML =
      state.categories.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  };

  const renderThreadList = () => {
    const threads = filteredThreads();
    const sel = state.ui.selectedCategoryId;
    $('activeCategoryHeading').textContent = sel === 'all' ? 'Semua Topik Diskusi' : categoryName(sel);
    $('clearSearchBtn').classList.toggle('d-none', !state.ui.searchQuery.trim());

    if (!threads.length) {
      $('threadListContainer').innerHTML =
        '<div class="card"><div class="card-body text-center py-5">' +
        '<p class="text-muted mb-3">Tidak ada topik diskusi yang sesuai dengan pencarian atau filter Anda.</p>' +
        '<button type="button" class="btn btn-outline-primary btn-sm" data-reset-filters>Tampilkan Semua Diskusi</button>' +
        '</div></div>';
      return;
    }

    $('threadListContainer').innerHTML = threads.map(t => {
      const preview = t.content.length > 170 ? t.content.slice(0, 170) + '...' : t.content;
      const id = esc(t.id);
      return `<div class="card mb-3"><div class="card-body">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
          <div class="small text-muted"><span class="fw-semibold text-primary">${esc(categoryName(t.categoryId))}</span> &middot; ${esc(t.authorName)} &middot; ${esc(t.createdAt)}</div>
          <div class="d-flex gap-1 flex-shrink-0">
            ${t.isPinned ? '<span class="badge text-bg-info"><i class="bi bi-pin-angle me-1"></i>Disematkan</span>' : ''}
            ${t.isLocked ? '<span class="badge text-bg-warning"><i class="bi bi-lock me-1"></i>Dikunci</span>' : ''}
          </div>
        </div>
        <h5 class="card-title mb-2"><a href="#" class="text-decoration-none text-dark" data-open-thread="${id}">${esc(t.title)}</a></h5>
        <p class="card-text text-secondary mb-3">${esc(preview)}</p>
        <div class="d-flex justify-content-between align-items-center">
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-sm ${t.isUpvoted ? 'btn-primary' : 'btn-outline-secondary'}" data-upvote-thread="${id}"><i class="bi bi-hand-thumbs-up me-1"></i>Bantu (${t.upvotes})</button>
            <button type="button" class="btn btn-sm btn-outline-secondary" data-open-thread="${id}"><i class="bi bi-chat me-1"></i>${commentsOf(t.id).length} Komentar</button>
          </div>
          <button type="button" class="btn btn-link btn-sm text-decoration-none" data-open-thread="${id}">Baca selengkapnya &rarr;</button>
        </div></div></div>`;
    }).join('');
  };

  const renderThreadDetail = () => {
    const t = findThread(state.ui.selectedThreadId);
    if (!t) return closeThreadDetail();

    const comments = commentsOf(t.id);
    $('threadDetailCard').innerHTML = `<div class="card"><div class="card-body">
      <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div class="small text-muted"><span class="fw-semibold text-primary">${esc(categoryName(t.categoryId))}</span> &middot; Ditulis oleh <strong>${esc(t.authorName)}</strong> (${esc(t.authorNrp)}) &middot; ${esc(t.createdAt)}</div>
        <div class="d-flex gap-1">
          ${t.isPinned ? '<span class="badge text-bg-info">Disematkan</span>' : ''}
          ${t.isLocked ? '<span class="badge text-bg-warning">Dikunci</span>' : ''}
        </div>
      </div>
      <h4 class="card-title mb-3">${esc(t.title)}</h4>
      <p class="card-text mb-4">${fmt(t.content)}</p>
      <div class="d-flex align-items-center gap-2 border-top pt-3">
        <button type="button" class="btn btn-sm ${t.isUpvoted ? 'btn-primary' : 'btn-outline-primary'}" data-upvote-thread="${esc(t.id)}"><i class="bi bi-hand-thumbs-up me-1"></i>Membantu (${t.upvotes})</button>
        <span class="text-muted small ms-auto">${comments.length} komentar pada topik ini</span>
      </div></div></div>`;

    $('detailCommentCountBadge').textContent = comments.length;
    $('commentListContainer').innerHTML = comments.length === 0
      ? '<p class="text-muted mb-0">Belum ada komentar. Jadilah yang pertama menanggapi topik ini.</p>'
      : comments.map((c, i) => `<div class="${i ? 'border-top pt-3 mt-3' : ''}">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <div class="small"><strong>${esc(c.authorName)}</strong> <span class="text-muted">(${esc(c.authorNrp)}) &middot; ${esc(c.createdAt)}</span></div>
            ${c.reported
              ? '<span class="badge text-bg-warning">Dilaporkan</span>'
              : `<button type="button" class="btn btn-link btn-sm text-muted text-decoration-none p-0" data-report-comment="${esc(c.id)}">Laporkan</button>`}
          </div>
          <p class="mb-0">${fmt(c.content)}</p></div>`).join('');

    $('lockedCommentNotice').classList.toggle('d-none', !t.isLocked);
    $('commentForm').classList.toggle('d-none', t.isLocked);
  };

  // Tampilkan daftar thread (false) atau detail thread (true)
  const showView = detail => {
    $('threadListView').classList.toggle('d-none', detail);
    $('threadDetailView').classList.toggle('d-none', !detail);
  };

  const openThreadDetail = id => {
    state.ui.selectedThreadId = id;
    $('commentInput').value = '';
    clearInvalid(['commentInput']);
    showView(true);
    renderThreadDetail();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function closeThreadDetail() {
    state.ui.selectedThreadId = null;
    showView(false);
    renderThreadList();
  }

  const toggleUpvote = id => {
    const t = findThread(id);
    if (!t) return;
    t.isUpvoted = !t.isUpvoted;
    t.upvotes += t.isUpvoted ? 1 : -1;
    save();
    state.ui.selectedThreadId === id ? renderThreadDetail() : renderThreadList();
  };

  const resetFilters = () => {
    Object.assign(state.ui, { selectedCategoryId: 'all', searchQuery: '' });
    $('searchInput').value = '';
    renderCategories();
    renderThreadList();
  };

  const openCreateThreadModal = () => {
    $('createThreadForm').reset();
    clearInvalid(['threadTitleInput', 'threadCategorySelect', 'threadContentInput']);
    renderCategories();
    showModal('createThreadModal', true);
  };

  const renderAll = () => {
    renderSidebar();
    renderCategories();
    state.ui.selectedThreadId ? renderThreadDetail() : renderThreadList();
  };

  // Event listeners
  $('openCreateThreadBtn').addEventListener('click', openCreateThreadModal);
  $('backToListBtn').addEventListener('click', closeThreadDetail);

  $('categoryListGroup').addEventListener('click', e => {
    const btn = e.target.closest('[data-category-id]');
    if (!btn) return;
    state.ui.selectedCategoryId = btn.dataset.categoryId || 'all';
    closeThreadDetail();
    renderCategories();
  });

  $('searchInput').addEventListener('input', e => {
    state.ui.searchQuery = e.target.value;
    renderThreadList();
  });

  $('clearSearchBtn').addEventListener('click', () => {
    state.ui.searchQuery = '';
    $('searchInput').value = '';
    renderThreadList();
  });

  // Delegasi klik: bantu, buka thread, laporkan komentar, reset filter
  document.addEventListener('click', e => {
    const hit = attr => e.target.closest(`[${attr}]`);
    let el;
    if ((el = hit('data-upvote-thread'))) { e.preventDefault(); toggleUpvote(el.dataset.upvoteThread); }
    else if ((el = hit('data-open-thread'))) { e.preventDefault(); openThreadDetail(el.dataset.openThread); }
    else if ((el = hit('data-report-comment'))) {
      state.ui.reportingCommentId = el.dataset.reportComment;
      showModal('reportCommentModal', true);
    } else if (hit('data-reset-filters')) resetFilters();
  });

  // Submit thread baru
  $('createThreadForm').addEventListener('submit', e => {
    e.preventDefault();
    const fields = ['threadTitleInput', 'threadCategorySelect', 'threadContentInput'].map($);
    const [title, categoryId, content] = fields.map(f => f.value.trim());
    fields.forEach(f => f.classList.toggle('is-invalid', !f.value.trim()));
    if (!title || !categoryId || !content) return;

    const thread = {
      id: 'thr-' + Date.now(), title, categoryId, content,
      authorName: state.currentUser.name,
      authorNrp: state.currentUser.nrp,
      createdAt: 'Baru saja',
      orderWeight: nextOrder++,
      upvotes: 0, isUpvoted: false, isPinned: false, isLocked: false
    };

    state.threads.unshift(thread);
    save();
    showModal('createThreadModal', false);
    Object.assign(state.ui, { selectedCategoryId: 'all', searchQuery: '' });
    $('searchInput').value = '';
    renderAll();
    openThreadDetail(thread.id);
    showToast('Thread diskusi berhasil dipublikasikan.');
  });

  // Submit komentar baru
  $('commentForm').addEventListener('submit', e => {
    e.preventDefault();
    const content = $('commentInput').value.trim();
    $('commentInput').classList.toggle('is-invalid', !content);
    const t = findThread(state.ui.selectedThreadId);
    if (!content || !t || t.isLocked) return;

    state.comments.push({
      id: 'com-' + Date.now(), threadId: t.id, content,
      authorName: state.currentUser.name,
      authorNrp: state.currentUser.nrp,
      createdAt: 'Baru saja', reported: false, reportReason: ''
    });

    save();
    $('commentInput').value = '';
    renderSidebar();
    renderThreadDetail();
    showToast('Komentar Anda telah ditambahkan.');
  });

  // Submit laporan komentar
  $('reportCommentForm').addEventListener('submit', e => {
    e.preventDefault();
    const c = state.comments.find(x => x.id === state.ui.reportingCommentId);
    if (c) Object.assign(c, { reported: true, reportReason: $('reportReasonSelect').value });
    state.ui.reportingCommentId = null;
    save();
    showModal('reportCommentModal', false);
    renderThreadDetail();
    showToast('Komentar berhasil dilaporkan untuk ditinjau Admin.');
  });

  // Inisialisasi: simpan data awal agar profile.html bisa membacanya
  save();
  renderAll();

  // Dukungan tautan dari profile.html: ?thread=ID atau ?new=1
  const params = new URLSearchParams(location.search);
  if (params.get('thread')) openThreadDetail(params.get('thread'));
  if (params.get('new') === '1') openCreateThreadModal();
})();
