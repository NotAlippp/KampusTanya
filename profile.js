(() => {
  'use strict';

  const KEY = 'kampustanya:data';

  // Profil default, dipakai bila forum.html belum pernah dibuka
  const DEFAULT_USER = {
    name: 'Alif Firdausi Ahla',
    nrp: '3126500036',
    department: 'Departemen Teknik Informatika dan Komputer (DTIK)',
    program: 'D3 Teknik Informatika',
    cohortYear: '2026',
    bio: 'Semoga sukses.'
  };

  // id input form -> properti user
  const FIELD_MAP = {
    editNameInput: 'name',
    editNrpInput: 'nrp',
    editDepartmentInput: 'department',
    editProgramInput: 'program',
    editCohortInput: 'cohortYear'
  };

  const $ = id => document.getElementById(id);
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ESC[c]);

  const readData = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  };
  const currentUser = (data = readData()) => data.currentUser || DEFAULT_USER;

  const showToast = msg => {
    $('userToastMessage').textContent = msg;
    if (window.bootstrap) bootstrap.Toast.getOrCreateInstance($('userToast')).show();
  };

  // Simpan perubahan profil tanpa menghapus data milik forum
  const saveProfile = (oldNrp, user) => {
    const data = readData();
    data.currentUser = user;
    ['threads', 'comments'].forEach(key => (data[key] || []).forEach(item => {
      if (item.authorNrp === oldNrp) Object.assign(item, { authorName: user.name, authorNrp: user.nrp });
    }));
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* penyimpanan penuh */ }
  };

  const render = () => {
    const data = readData();
    const u = currentUser(data);
    const comments = data.comments || [];
    const categories = data.categories || [];
    const mine = (data.threads || []).filter(t => t.authorNrp === u.nrp);

    const text = {
      navUserLabel: `${u.name} (${u.nrp})`,
      profileDisplayName: u.name,
      profileDisplayNrp: u.nrp,
      profileDisplayDepartment: u.department,
      profileDisplayProgram: u.program,
      profileDisplayCohort: u.cohortYear,
      profileDisplayBio: u.bio || '-',
      profileStatThreads: mine.length,
      profileStatComments: comments.filter(c => c.authorNrp === u.nrp).length
    };
    Object.entries(text).forEach(([id, v]) => { $(id).textContent = v; });

    $('myThreadsContainer').innerHTML = !mine.length
      ? '<div class="list-group-item text-muted py-4 text-center">Anda belum membuat thread diskusi apa pun.</div>'
      : mine.sort((a, b) => b.orderWeight - a.orderWeight).map(t => {
          const cat = categories.find(c => c.id === t.categoryId);
          const count = comments.filter(c => c.threadId === t.id).length;
          return `<a href="forum.html?thread=${encodeURIComponent(t.id)}" class="list-group-item list-group-item-action text-decoration-none text-dark">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div><div class="fw-semibold">${esc(t.title)}</div>
              <div class="small text-muted">${esc(cat ? cat.name : 'Umum')} &middot; ${esc(t.createdAt)} &middot; ${count} komentar</div></div>
              <span class="badge text-bg-light border text-dark">${t.upvotes} bantu</span>
            </div></a>`;
        }).join('');
  };

  const showEditMode = on => {
    if (on) {
      const u = currentUser();
      Object.entries(FIELD_MAP).forEach(([id, key]) => {
        $(id).value = u[key];
        $(id).classList.remove('is-invalid');
      });
      $('editBioInput').value = u.bio || '';
    }
    $('profileReadView').classList.toggle('d-none', on);
    $('profileEditForm').classList.toggle('d-none', !on);
  };

  $('toggleEditProfileBtn').addEventListener('click', () =>
    showEditMode($('profileEditForm').classList.contains('d-none')));
  $('cancelEditProfileBtn').addEventListener('click', () => showEditMode(false));

  $('profileEditForm').addEventListener('submit', e => {
    e.preventDefault();
    const oldNrp = currentUser().nrp;
    const user = { ...currentUser(), bio: $('editBioInput').value.trim() };

    let valid = true;
    Object.entries(FIELD_MAP).forEach(([id, key]) => {
      const value = $(id).value.trim();
      $(id).classList.toggle('is-invalid', !value);
      if (!value) valid = false;
      user[key] = value;
    });
    if (!valid) return;

    saveProfile(oldNrp, user);
    showEditMode(false);
    render();
    showToast('Profil mahasiswa berhasil diperbarui.');
  });

  render();
})();
