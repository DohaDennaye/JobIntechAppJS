// App JS - CRUD local (in-memory) using data.json as initial source.
// NOTE: Because browsers don't allow writing to local files via fetch,
// this app keeps data in memory. To persist between reloads you can enable localStorage.

// State
let students = [];

// Elements
const studentsList = document.getElementById('studentsList');
const formSection = document.getElementById('formSection');
const studentForm = document.getElementById('studentForm');
const btnAdd = document.getElementById('btnAdd');
const cancelBtn = document.getElementById('cancelBtn');

const studentIdInput = document.getElementById('studentId');
const prenomInput = document.getElementById('prenom');
const nomInput = document.getElementById('nom');
const emailInput = document.getElementById('email');
const telInput = document.getElementById('tel');
const dateInput = document.getElementById('dateNaissance');
const diplomeInput = document.getElementById('diplome');
const formationInput = document.getElementById('formation');
const photoInput = document.getElementById('photo');

const detailPanel = document.getElementById('detailPanel');
const closeDetail = document.getElementById('closeDetail');
const detailPhoto = document.getElementById('detailPhoto');
const detailName = document.getElementById('detailName');
const detailEmail = document.getElementById('detailEmail');
const detailTel = document.getElementById('detailTel');
const detailDate = document.getElementById('detailDate');
const detailDiplome = document.getElementById('detailDiplome');
const detailFormation = document.getElementById('detailFormation');
const editBtn = document.getElementById('editBtn');
const deleteBtn = document.getElementById('deleteBtn');

// Load initial data.json
async function loadData(){
  try {
    const res = await fetch('data.json', { cache: "no-store" });
    students = await res.json();
  } catch(err) {
    console.warn('Impossible de charger data.json, démarrage avec liste vide.', err);
    students = [];
  }
  // If localStorage has saved data, prefer it
  const saved = localStorage.getItem('students_data_v1');
  if (saved) {
    try {
      students = JSON.parse(saved);
    } catch(e){}
  }
  renderList();
}
loadData();

function saveToLocal(){
  localStorage.setItem('students_data_v1', JSON.stringify(students));
}

// Render functions
function renderList(){
  studentsList.innerHTML = '';
  if (students.length === 0){
    studentsList.innerHTML = '<div class="card"><p>Aucun inscrit pour le moment.</p></div>';
    return;
  }
  students.forEach(s => {
    const card = document.createElement('div');
    card.className = 'student-card card';
    card.innerHTML = `
      <img src="${s.photo || 'https://via.placeholder.com/120'}" alt="photo">
      <div>
        <h4>${escapeHtml(s.prenom)} ${escapeHtml(s.nom)}</h4>
        <p>${escapeHtml(s.formation)}</p>
      </div>
    `;
    card.addEventListener('click', () => showDetail(s.id));
    studentsList.appendChild(card);
  });
}

function showDetail(id){
  const s = students.find(x => x.id === id);
  if (!s) return;
  detailPanel.classList.remove('hidden');
  detailPanel.setAttribute('aria-hidden','false');

  detailPhoto.src = s.photo || 'https://via.placeholder.com/400x240';
  detailName.textContent = s.prenom + ' ' + s.nom;
  detailEmail.textContent = s.email;
  detailTel.textContent = s.tel;
  detailDate.textContent = s.dateNaissance;
  detailDiplome.textContent = s.diplome;
  detailFormation.textContent = s.formation;

  editBtn.onclick = () => startEdit(s.id);
  deleteBtn.onclick = () => removeStudent(s.id);
}

closeDetail.onclick = () => {
  detailPanel.classList.add('hidden');
  detailPanel.setAttribute('aria-hidden','true');
};

// Helpers
function escapeHtml(str){
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// Open form
btnAdd.addEventListener('click', () => {
  studentForm.reset();
  studentIdInput.value = '';
  formSection.classList.remove('hidden');
  formSection.setAttribute('aria-hidden','false');
  document.getElementById('formTitle').textContent = 'Ajouter un étudiant';
});

// Cancel
cancelBtn.addEventListener('click', () => {
  formSection.classList.add('hidden');
  formSection.setAttribute('aria-hidden','true');
});

// Submit form
studentForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const idVal = studentIdInput.value;
  const payload = {
    id: idVal ? Number(idVal) : Date.now(),
    prenom: prenomInput.value.trim(),
    nom: nomInput.value.trim(),
    email: emailInput.value.trim(),
    tel: telInput.value.trim(),
    dateNaissance: dateInput.value,
    diplome: diplomeInput.value.trim(),
    formation: formationInput.value.trim(),
    photo: photoInput.value.trim() || null
  };

  if (!payload.prenom || !payload.nom) return alert('Prénom et nom requis');

  if (idVal) {
    // update
    const idx = students.findIndex(x => x.id === Number(idVal));
    if (idx > -1) students[idx] = payload;
  } else {
    students.push(payload);
  }

  saveToLocal();
  renderList();
  formSection.classList.add('hidden');
});

// Edit existing
function startEdit(id){
  const s = students.find(x => x.id === id);
  if (!s) return;
  studentIdInput.value = s.id;
  prenomInput.value = s.prenom;
  nomInput.value = s.nom;
  emailInput.value = s.email;
  telInput.value = s.tel;
  dateInput.value = s.dateNaissance;
  diplomeInput.value = s.diplome;
  formationInput.value = s.formation;
  photoInput.value = s.photo || '';

  document.getElementById('formTitle').textContent = 'Modifier un étudiant';
  formSection.classList.remove('hidden');
  formSection.setAttribute('aria-hidden','false');
}

// Remove
function removeStudent(id){
  if (!confirm('Supprimer cet étudiant ?')) return;
  students = students.filter(x => x.id !== id);
  saveToLocal();
  renderList();
  detailPanel.classList.add('hidden');
}
