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
  const visible = abilities.filter(card => (category === 'todas' || card.categoria === category) &&
    `${card.nome} ${card.efeito} ${card.custo}`.toLocaleLowerCase('pt-BR').includes(query));
  grid.innerHTML = visible.length ? visible.map(card => {
    const meta = categoryMeta[card.categoria] || { label: card.categoria, color: 'gold' };
    const image = imageFor(card);
    return `<button class="ability-card ${meta.color}" type="button" data-card-number="${escapeHtml(card.numero)}" aria-label="Ver carta ${escapeHtml(card.nome)}"><span class="card-frame"><span class="ability-top"><span class="ability-name">${escapeHtml(card.nome)}</span><span class="ability-number">${String(card.numero).padStart(2, '0')}</span></span><span class="ability-category">${escapeHtml(meta.label)}</span><img class="card-art-image" src="https://www.deckofcardsapi.com/static/img/${image}.png" alt="Carta de baralho ${image}" loading="lazy"><span class="ability-effect">${escapeHtml(card.efeito)}</span><span class="ability-cost"><span>CUSTO</span><b>${escapeHtml(card.custo)}</b></span></span></button>`;
  }).join('') : '<div class="empty-state">Nenhuma carta encontrada. Tente outro nome ou categoria.</div>';
  document.querySelector('#card-count').textContent = `${visible.length} ${visible.length === 1 ? 'habilidade' : 'habilidades'}`;
  status.textContent = `Exibindo ${visible.length} de ${abilities.length} cartas.`;
}

for (const category of [...new Set(abilities.map(card => card.categoria))]) {
  const option = document.createElement('option');
  option.value = category;
  option.textContent = categoryMeta[category]?.label || category;
  filter.append(option);
}
renderAbilities();
search.addEventListener('input', renderAbilities);
filter.addEventListener('change', renderAbilities);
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
  const meta = categoryMeta[card.categoria] || { label: card.categoria, color: 'gold' };
  const image = imageFor(card);
  const article = modal.querySelector('.modal-card');
  article.className = `modal-card ability-card ${meta.color}`;
  article.innerHTML = `<div class="modal-card-inner"><div class="ability-top"><span class="ability-name">${escapeHtml(card.nome)}</span><span class="ability-number">${String(card.numero).padStart(2, '0')}</span></div><span class="ability-category">${escapeHtml(meta.label)}</span><img class="modal-art-image" src="https://www.deckofcardsapi.com/static/img/${image}.png" alt="Carta de baralho ${image}"><span class="modal-type">Habilidade</span><p class="ability-effect">${escapeHtml(card.efeito)}</p><div class="ability-cost"><span>CUSTO</span><b>${escapeHtml(card.custo)}</b></div></div>`;
  modal.showModal();
});
modal.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
