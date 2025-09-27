import { listIdeas, createIdea, voteIdea } from './ideasApi.js';

// === CONFIG ===
// Cambia esto por la fecha/hora real de cierre del reto
// Ejemplo: dentro de 3 días desde ahora
const deadline = new Date('2025-09-27T22:00:00Z');
// Anti-spam básico por navegador (solo para votos)
const votedKey = 'votedIdeas';
const getVoted = () => new Set(JSON.parse(localStorage.getItem(votedKey) || '[]'));
const addVoted = (id) => {
  const set = getVoted(); set.add(id);
  localStorage.setItem(votedKey, JSON.stringify([...set]));
};

// === DOM refs ===
const countdownEl = document.getElementById('countdown');
const form = document.getElementById('ideaForm');
const ideaText = document.getElementById('ideaText');
const submitBtn = document.getElementById('submitBtn');
const formMsg = document.getElementById('formMsg');
const ideasList = document.getElementById('ideasList');

// === Estado UI por tiempo ===
function isClosed() {
  return new Date() >= deadline;
}

function updateControlsByTime() {
  const closed = isClosed();
  form.querySelectorAll('textarea,button').forEach(el => el.disabled = closed);
  if (closed) formMsg.textContent = 'El reto está cerrado. Solo lectura.';
  else formMsg.textContent = '';
}

// === Countdown ===
function tick() {
  const s = Math.max(0, Math.floor((deadline - new Date()) / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  countdownEl.textContent = s === 0 ? 'CERRADO' : `${d}d ${h}h ${m}m ${ss}s`;
  if (s === 0) updateControlsByTime();
}
setInterval(tick, 1000);
tick();

// === Pintar lista ===
async function refreshList() {
  const ideas = await listIdeas(); // ya vienen ordenadas por votos desc
  const voted = getVoted();
  ideasList.innerHTML = '';

  if (ideas.length === 0) {
    ideasList.innerHTML = '<li>(Sin ideas aún. ¡Sé la primera!)</li>';
    return;
  }

  for (const idea of ideas) {
    const li = document.createElement('li');

    const text = document.createElement('span');
    text.textContent = idea.text; // evita inyección
    text.style.display = 'inline-block';
    text.style.marginRight = '12px';

    const votes = document.createElement('strong');
    votes.textContent = `❤ ${idea.votes}`;
    votes.style.marginRight = '8px';

    const btn = document.createElement('button');
    btn.textContent = 'Votar';
    const disabled = isClosed() || voted.has(idea.id);
    btn.disabled = disabled;
    btn.addEventListener('click', async () => {
      try {
        btn.disabled = true;
        await voteIdea(idea.id);
        addVoted(idea.id);
        await refreshList();
      } catch (e) {
        console.error(e);
        btn.disabled = false;
        alert('No se pudo votar. Reintenta.');
      }
    });

    li.append(text, votes, btn);
    ideasList.appendChild(li);
  }
}

// === Enviar idea ===
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isClosed()) return;

  const t = ideaText.value.trim();
  if (!t) { formMsg.textContent = 'El texto está vacío.'; return; }
  if (t.length > 200) { formMsg.textContent = 'Máximo 200 caracteres.'; return; }

  submitBtn.disabled = true;
  try {
    await createIdea(t);
    ideaText.value = '';
    formMsg.textContent = '¡Reto enviado!';
    await refreshList();
  } catch (err) {
    console.error(err);
    formMsg.textContent = 'Error al enviar el reto.';
  } finally {
    submitBtn.disabled = false;
    updateControlsByTime();
  }
});


// Inicial
updateControlsByTime();
refreshList();
