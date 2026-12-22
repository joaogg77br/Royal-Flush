import data from '../royal-flush-habilidades.json';
import '../style.css';

const categoryMeta = {
  Joker: { label: 'Coringa', color: 'gold' },
  Brick: { label: 'Brick', color: 'brick' },
  'Medium Cards': { label: 'Cartas médias', color: 'medium' },
  Sacrifice: { label: 'Sacrifício', color: 'sacrifice' },
  Hope: { label: 'Esperança', color: 'hope' },
  'Silver Bullet': { label: 'Bala de prata', color: 'silver' }
};
const grid = document.querySelector('#ability-grid');
const search = document.querySelector('#card-search');
const filter = document.querySelector('#category-filter');
const status = document.querySelector('#catalog-status');
const modal = document.querySelector('#card-modal');
const abilities = data.habilidades || [];
const handCards = document.querySelector('#hand-cards');
let activeTab = 'all';
const hand = new Set();
const inGame = new Set(abilities.map(card => String(card.numero)));
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const imageFor = card => {
  const ranks = ['A','2','3','4','5','6','7','8','9','0','J','Q','K'];
  const suits = ['S','H','D','C'];
  const index = (Number(card.numero || 1) - 1) % 52;
  return ranks[index % 13] + suits[Math.floor(index / 13)];
};

function renderAbilities() {
  const query = search.value.trim().toLocaleLowerCase('pt-BR');
  const category = filter.value;
  const source = activeTab === 'game' ? abilities.filter(card => inGame.has(String(card.numero))) : abilities;
  const visible = source.filter(card => (category === 'todas' || card.categoria === category) &&
    `${card.nome} ${card.efeito} ${card.custo}`.toLocaleLowerCase('pt-BR').includes(query));
  grid.innerHTML = visible.length ? visible.map(card => {
    const meta = categoryMeta[card.categoria] || { label: card.categoria, color: 'gold' };
    const image = imageFor(card);
    const art = card.imagem || `https://www.deckofcardsapi.com/static/img/${image}.png`;
    const artAlt = card.imagem ? `Ilustração de ${card.nome}` : `Carta de baralho ${image}`;
    const selected = hand.has(String(card.numero));
    const action = activeTab === 'game' ? 'Colocar na mão' : 'Ver carta';
    return `<button class="ability-card ${meta.color}${selected ? ' is-in-hand' : ''}" type="button" data-card-number="${escapeHtml(card.numero)}" aria-label="${action}: ${escapeHtml(card.nome)}"><span class="card-frame"><span class="ability-top"><span class="ability-name">${escapeHtml(card.nome)}</span><span class="ability-number">${String(card.numero).padStart(2, '0')}</span></span><span class="ability-category">${escapeHtml(meta.label)} · Naipe: ${escapeHtml(card.naipe)}</span><img class="card-art-image" src="${escapeHtml(art)}" alt="${escapeHtml(artAlt)}" loading="lazy"><span class="ability-effect">${escapeHtml(card.efeito)}</span><span class="ability-cost"><span>CUSTO</span><b>${escapeHtml(card.custo)}</b></span>${activeTab === 'game' ? '<span class="hand-select-label">+ Colocar na mão</span>' : ''}</span></button>`;
  }).join('') : '<div class="empty-state">Nenhuma carta encontrada. Tente outro nome ou categoria.</div>';
  document.querySelector('#card-count').textContent = `${visible.length} ${visible.length === 1 ? 'carta' : 'cartas'}`;
  document.querySelector('#selected-count').textContent = inGame.size;
  status.textContent = `Exibindo ${visible.length} de ${abilities.length} cartas.`;
  renderHand();
}

function renderHand() {
  const cards = abilities.filter(card => hand.has(String(card.numero)));
  document.querySelector('#hand-cards').innerHTML = cards.length ? cards.map(card => {
    const meta = categoryMeta[card.categoria] || { label: card.categoria };
    const image = imageFor(card);
    const art = card.imagem || `https://www.deckofcardsapi.com/static/img/${image}.png`;
    const artAlt = card.imagem ? `Ilustração de ${card.nome}` : `Carta de baralho ${image}`;
    return `<div class="hand-card" data-hand-card="${card.numero}" title="${escapeHtml(card.nome)}"><button class="hand-card-face" type="button" aria-label="Ver ${escapeHtml(card.nome)}"><strong>${escapeHtml(card.nome)}</strong><span>${escapeHtml(meta.label)} · ${escapeHtml(card.naipe)}</span><img src="${escapeHtml(art)}" alt="${escapeHtml(artAlt)}" loading="lazy"><small>${escapeHtml(card.custo)}</small></button><button class="hand-discard" type="button" data-discard="${card.numero}" aria-label="Descartar ${escapeHtml(card.nome)}">×</button></div>`;
  }).join('') : '';
}

handCards.addEventListener('wheel', event => {
  if (handCards.scrollWidth <= handCards.clientWidth) return;
  event.preventDefault();
  handCards.scrollLeft += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
}, { passive: false });

for (const category of [...new Set(abilities.map(card => card.categoria))]) {
  const option = document.createElement('option');
  option.value = category;
  option.textContent = categoryMeta[category]?.label || category;
  filter.append(option);
}
renderAbilities();
search.addEventListener('input', renderAbilities);
filter.addEventListener('change', renderAbilities);
document.querySelectorAll('[data-card-tab]').forEach(tab => tab.addEventListener('click', () => {
  activeTab = tab.dataset.cardTab;
  document.querySelectorAll('[data-card-tab]').forEach(item => {
    const selected = item === tab;
    item.classList.toggle('is-active', selected);
    item.setAttribute('aria-selected', String(selected));
  });
  renderAbilities();
}));
document.querySelector('#hand-reset').addEventListener('click', () => {
  hand.clear();
  inGame.clear();
  abilities.forEach(card => inGame.add(String(card.numero)));
  renderAbilities();
});
document.querySelector('.menu-toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  const open = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!open));
  document.querySelector('.topbar nav').classList.toggle('is-open', !open);
});
grid.addEventListener('click', event => {
  const button = event.target.closest('[data-card-number]');
  const card = button && abilities.find(item => String(item.numero) === button.dataset.cardNumber);
  if (!card) return;
  if (activeTab === 'game') {
    const key = String(card.numero);
    inGame.delete(key);
    hand.add(key);
    renderAbilities();
    return;
  }
  const meta = categoryMeta[card.categoria] || { label: card.categoria, color: 'gold' };
  const image = imageFor(card);
  const article = modal.querySelector('.modal-card');
  article.className = `modal-card ability-card ${meta.color}`;
  const art = card.imagem || `https://www.deckofcardsapi.com/static/img/${image}.png`;
  const artAlt = card.imagem ? `Ilustração de ${card.nome}` : `Carta de baralho ${image}`;
  article.innerHTML = `<div class="modal-card-inner"><div class="ability-top"><span class="ability-name">${escapeHtml(card.nome)}</span><span class="ability-number">${String(card.numero).padStart(2, '0')}</span></div><span class="ability-category">${escapeHtml(meta.label)} · Naipe: ${escapeHtml(card.naipe)}</span><img class="modal-art-image" src="${escapeHtml(art)}" alt="${escapeHtml(artAlt)}"><span class="modal-type">Habilidade</span><p class="ability-effect">${escapeHtml(card.efeito)}</p><div class="ability-cost"><span>CUSTO</span><b>${escapeHtml(card.custo)}</b></div></div>`;
  modal.showModal();
});
document.querySelector('#hand-cards').addEventListener('click', event => {
  const discard = event.target.closest('[data-discard]');
  if (discard) { hand.delete(discard.dataset.discard); renderAbilities(); return; }
  const item = event.target.closest('[data-hand-card]');
  const card = item && abilities.find(entry => String(entry.numero) === item.dataset.handCard);
  if (!card) return;
  const meta = categoryMeta[card.categoria] || { label: card.categoria, color: 'gold' };
  const image = imageFor(card);
  const article = modal.querySelector('.modal-card');
  article.className = `modal-card ability-card ${meta.color}`;
  const art = card.imagem || `https://www.deckofcardsapi.com/static/img/${image}.png`;
  const artAlt = card.imagem ? `Ilustração de ${card.nome}` : `Carta de baralho ${image}`;
  article.innerHTML = `<div class="modal-card-inner"><div class="ability-top"><span class="ability-name">${escapeHtml(card.nome)}</span><span class="ability-number">${String(card.numero).padStart(2, '0')}</span></div><span class="ability-category">${escapeHtml(meta.label)} · Naipe: ${escapeHtml(card.naipe)}</span><img class="modal-art-image" src="${escapeHtml(art)}" alt="${escapeHtml(artAlt)}"><span class="modal-type">Habilidade</span><p class="ability-effect">${escapeHtml(card.efeito)}</p><div class="ability-cost"><span>CUSTO</span><b>${escapeHtml(card.custo)}</b></div></div>`;
  modal.showModal();
});
document.querySelector('#collection-toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  const handVisible = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!handVisible));
  document.querySelector('#hand-tray').hidden = handVisible;
  button.querySelector('span').textContent = handVisible ? 'Mostrar mão' : 'Ocultar mão';
  button.firstChild.textContent = handVisible ? '▴ ' : '▾ ';
});
modal.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
