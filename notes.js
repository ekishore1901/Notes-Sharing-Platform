const notesGrid = document.getElementById('notesGrid');
const addNoteBtn = document.getElementById('addNoteBtn');
const searchInput = document.getElementById('searchInput');
const filterSubject = document.getElementById('filterSubject');
const filterInstitution = document.getElementById('filterInstitution');
const previewModal = document.getElementById('previewModal');
const closeModal = document.getElementById('closeModal');
const previewTitle = document.getElementById('previewTitle');
const previewMeta = document.getElementById('previewMeta');
const previewBody = document.getElementById('previewBody');
const saveBtn = document.getElementById('saveBtn');
const rateUpBtn = document.getElementById('rateUpBtn');
const themeToggle = document.getElementById('themeToggle');

let notes = JSON.parse(localStorage.getItem('notesPlatformNotes')) || [
  {
    id: 1,
    title: 'Data Structures Basics',
    subject: 'Computer Science',
    tag: 'DSA',
    institution: 'Anna University',
    description: 'Short revision note for linked list, stack, queue.',
    content: 'This is a sample note content for preview.',
    fileName: 'datastructures.txt',
    ratings: 4,
    saved: false,
    createdAt: Date.now() - 100000
  },
  {
    id: 2,
    title: 'Organic Chemistry Formula Sheet',
    subject: 'Chemistry',
    tag: 'Organic',
    institution: 'Madras University',
    description: 'Important formulas and reactions.',
    content: 'Sample organic chemistry note content.',
    fileName: 'organic.pdf',
    ratings: 5,
    saved: true,
    createdAt: Date.now() - 50000
  }
];

let currentNote = null;
let activeFilter = 'all';

function saveToStorage() {
  localStorage.setItem('notesPlatformNotes', JSON.stringify(notes));
}

function populateFilters() {
  const subjects = [...new Set(notes.map(n => n.subject))];
  const institutions = [...new Set(notes.map(n => n.institution))];

  filterSubject.innerHTML = '<option value="">All Subjects</option>' + subjects.map(s => `<option value="${s}">${s}</option>`).join('');
  filterInstitution.innerHTML = '<option value="">All Institutions</option>' + institutions.map(i => `<option value="${i}">${i}</option>`).join('');
}

function renderNotes() {
  const q = searchInput.value.toLowerCase();
  const s = filterSubject.value;
  const i = filterInstitution.value;

  const filtered = notes.filter(n => {
    const matchesSearch =
      n.title.toLowerCase().includes(q) ||
      n.subject.toLowerCase().includes(q) ||
      n.tag.toLowerCase().includes(q) ||
      n.institution.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q);

    const matchesSubject = !s || n.subject === s;
    const matchesInstitution = !i || n.institution === i;

    const matchesChip =
      activeFilter === 'all' ||
      (activeFilter === 'saved' && n.saved) ||
      (activeFilter === 'toprated' && n.ratings >= 4) ||
      (activeFilter === 'recent' && Date.now() - n.createdAt < 7 * 24 * 60 * 60 * 1000);

    return matchesSearch && matchesSubject && matchesInstitution && matchesChip;
  });

  notesGrid.innerHTML = filtered.map(note => `
    <article class="note-card">
      <h4>${note.title}</h4>
      <div>
        <span class="badge">${note.subject}</span>
        <span class="badge">${note.tag}</span>
      </div>
      <p><strong>Institution:</strong> ${note.institution}</p>
      <p>${note.description}</p>
      <p><strong>Rating:</strong> ${'★'.repeat(note.ratings)}${'☆'.repeat(5 - note.ratings)}</p>
      <div class="note-actions">
        <button class="btn primary" onclick="openPreview(${note.id})">Preview</button>
        <button class="btn secondary" onclick="toggleSave(${note.id})">${note.saved ? 'Saved' : 'Save'}</button>
        <button class="btn secondary" onclick="rateNote(${note.id})">Rate +1</button>
      </div>
    </article>
  `).join('');
}

window.openPreview = function(id) {
  currentNote = notes.find(n => n.id === id);
  previewTitle.textContent = currentNote.title;
  previewMeta.textContent = `${currentNote.subject} • ${currentNote.tag} • ${currentNote.institution} • ${currentNote.fileName}`;
  previewBody.textContent = currentNote.content;
  previewModal.classList.remove('hidden');
};

window.toggleSave = function(id) {
  const note = notes.find(n => n.id === id);
  note.saved = !note.saved;
  saveToStorage();
  renderNotes();
};

window.rateNote = function(id) {
  const note = notes.find(n => n.id === id);
  note.ratings = Math.min(5, note.ratings + 1);
  saveToStorage();
  renderNotes();
};

addNoteBtn.addEventListener('click', async () => {
  const fileInput = document.getElementById('noteFile');
  const file = fileInput.files[0];
  const title = document.getElementById('noteTitle').value.trim();
  const subject = document.getElementById('noteSubject').value.trim();
  const tag = document.getElementById('noteTag').value.trim();
  const institution = document.getElementById('noteInstitution').value.trim();
  const description = document.getElementById('noteDescription').value.trim();

  if (!title || !subject || !tag || !institution || !description) {
    alert('Please fill all fields.');
    return;
  }

  let content = 'No file content preview available.';
  let fileName = 'manual-note.txt';

  if (file) {
    fileName = file.name;
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      content = await file.text();
    } else {
      content = `PDF uploaded: ${file.name}\nPreview can be enhanced using a PDF library later.`;
    }
  }

  const newNote = {
    id: Date.now(),
    title,
    subject,
    tag,
    institution,
    description,
    content,
    fileName,
    ratings: 0,
    saved: false,
    createdAt: Date.now()
  };

  notes.unshift(newNote);
  saveToStorage();
  populateFilters();
  renderNotes();
  document.querySelectorAll('.hero-card input, .hero-card textarea').forEach(el => {
    if (el.type !== 'file') el.value = '';
  });
  fileInput.value = '';
});

searchInput.addEventListener('input', renderNotes);
filterSubject.addEventListener('change', renderNotes);
filterInstitution.addEventListener('change', renderNotes);

document.querySelectorAll('.chip').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderNotes();
  });
});

closeModal.addEventListener('click', () => previewModal.classList.add('hidden'));
previewModal.addEventListener('click', (e) => {
  if (e.target === previewModal) previewModal.classList.add('hidden');
});

saveBtn.addEventListener('click', () => {
  if (!currentNote) return;
  currentNote.saved = true;
  saveToStorage();
  renderNotes();
  previewModal.classList.add('hidden');
});

rateUpBtn.addEventListener('click', () => {
  if (!currentNote) return;
  currentNote.ratings = Math.min(5, currentNote.ratings + 1);
  saveToStorage();
  renderNotes();
});

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

populateFilters();
renderNotes();