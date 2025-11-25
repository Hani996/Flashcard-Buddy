// Flashcard Buddy - JS Datei
// Bonus: Suche, Kategorie, Bearbeiten usw.



const form = document.getElementById('add-card-form');
const frontInput = document.getElementById('card-front');
const backInput = document.getElementById('card-back');
const cardsContainer = document.getElementById('cards-container');
const cardCountEl = document.getElementById('card-count');
const formError = document.getElementById('form-error');
const formSuccess = document.getElementById('form-success');
const clearAllBtn = document.getElementById('clear-all-btn');




// Bonusfunktionen: Suche und Kategorie
let searchInput = document.getElementById('search-input');
let categoryInput = document.getElementById('category-input');





// wenn die Felder noch nicht im HTML sind -> erstellen
if (!searchInput) {
  const s = document.createElement('input');
  s.type = 'text';
  s.placeholder = 'Karte suchen...';
  s.id = 'search-input';
  document.querySelector('.cards-section .section-header').prepend(s);
  searchInput = s;
}
if (!categoryInput) {
  const c = document.createElement('input');
  c.type = 'text';
  c.placeholder = 'Kategorie (optional)';
  c.id = 'category-input';
  form.insertBefore(c, form.querySelector('.form-actions'));
  categoryInput = c;
}

const STORAGE_KEY = 'flashcardBuddy.cards';
let cards = [];





// Karten laden
function loadCardsFromStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return;
  try {
    cards = JSON.parse(data);
  } catch (e) {
    console.error('Fehler beim Laden', e);
  }
}





// Karten speichern
function saveCardsToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}





// ID generieren
function generateId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}





// UI updaten
function updateUIState() {
  cardCountEl.textContent = cards.length;
  clearAllBtn.style.display = cards.length > 0 ? 'inline-block' : 'none';
}





// Feedback anzeigen
function showError(msg) {
  formError.textContent = msg;
  formError.style.display = 'block';
  setTimeout(() => (formError.style.display = 'none'), 2000);
}
function showSuccess(msg) {
  formSuccess.textContent = msg;
  formSuccess.style.display = 'block';
  setTimeout(() => (formSuccess.style.display = 'none'), 2000);
}




// Karte erstellen
function createCardElement(card) {
  const div = document.createElement('div');
  div.className = 'card';

  const front = document.createElement('div');
  front.className = 'card-front';
  front.textContent = card.front;

  const cat = document.createElement('p');
  cat.style.fontSize = '0.85rem';
  cat.style.color = '#94a3b8';
  if (card.category) cat.textContent = 'Kategorie: ' + card.category;

  const back = document.createElement('div');
  back.className = 'card-back';
  back.textContent = card.back;
  if (card.showAnswer) back.classList.add('visible');

  const btns = document.createElement('div');
  btns.className = 'card-actions';

  const showBtn = document.createElement('button');
  showBtn.textContent = 'Antwort zeigen';
  showBtn.className = 'btn btn-secondary';

  const editBtn = document.createElement('button');
  editBtn.textContent = 'Bearbeiten';
  editBtn.className = 'btn btn-primary';

  const delBtn = document.createElement('button');
  delBtn.textContent = 'Löschen';
  delBtn.className = 'btn btn-danger';






  // antwort zeigen
  showBtn.addEventListener('click', () => {
    card.showAnswer = !card.showAnswer;
    if (card.showAnswer) back.classList.add('visible');
    else back.classList.remove('visible');
    saveCardsToStorage();
  });





  // bearbeiten
  editBtn.addEventListener('click', () => {
    const nf = prompt('Neue Frage:', card.front);
    if (nf === null) return;
    const nb = prompt('Neue Antwort:', card.back);
    if (nb === null) return;
    const nc = prompt('Neue Kategorie:', card.category || '');
    card.front = nf.trim() || card.front;
    card.back = nb.trim() || card.back;
    if (nc.trim() !== '') card.category = nc.trim();
    saveCardsToStorage();
    renderCards();
    showSuccess('Karte geändert');
  });





  // löschen
  delBtn.addEventListener('click', () => {
    if (confirm('Wirklich löschen?')) {
      cards = cards.filter((c) => c.id !== card.id);
      saveCardsToStorage();
      renderCards();
      showSuccess('Karte gelöscht');
    }
  });

  btns.appendChild(showBtn);
  btns.appendChild(editBtn);
  btns.appendChild(delBtn);

  div.appendChild(front);
  div.appendChild(cat);
  div.appendChild(back);
  div.appendChild(btns);

  return div;
}






// Karten rendern
function renderCards() {
  cardsContainer.innerHTML = '';
  const q = searchInput.value.trim().toLowerCase();

  const filtered = cards.filter(
    (c) =>
      c.front.toLowerCase().includes(q) ||
      c.back.toLowerCase().includes(q) ||
      (c.category && c.category.toLowerCase().includes(q))
  );

  if (filtered.length === 0) {
    const e = document.createElement('div');
    e.className = 'empty-state';
    e.innerHTML =
      '<p>📭 Keine Karten gefunden.</p><p class="empty-hint">Versuch ein anderes Wort.</p>';
    cardsContainer.appendChild(e);
  } else {
    filtered.forEach((c) => cardsContainer.appendChild(createCardElement(c)));
  }

  updateUIState();
}





// neue Karte hinzufügen
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = frontInput.value.trim();
  const b = backInput.value.trim();
  const cat = categoryInput.value.trim();

  if (!f || !b) return showError('Bitte Felder ausfüllen.');

  const newCard = {
    id: generateId(),
    front: f,
    back: b,
    category: cat,
    showAnswer: false,
  };
  cards.push(newCard);
  saveCardsToStorage();
  renderCards();
  showSuccess('Karte hinzugefügt!');
  frontInput.value = '';
  backInput.value = '';
  categoryInput.value = '';
});






// alle löschen
clearAllBtn.addEventListener('click', () => {
  if (confirm('Alle Karten löschen?')) {
    cards = [];
    saveCardsToStorage();
    renderCards();
    showSuccess('Alle Karten gelöscht');
  }
});





// live Suche
searchInput.addEventListener('input', renderCards);




// Start
loadCardsFromStorage();
renderCards();
