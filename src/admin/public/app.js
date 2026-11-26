import { escapeHtml, fetchJson, formatDate } from './common.js';

const rowsEl = document.getElementById('rows');
const filtersEl = document.getElementById('filters');

let data = { types: {}, stats: {}, items: [] };
let activeType = new URLSearchParams(location.search).get('type') || 'all';

const detailUrl = (item) => `/application.html?type=${item.type}&id=${item.id}`;

const renderStats = () => {
  for (const [key, value] of Object.entries(data.stats)) {
    const el = document.getElementById(`stat-${key}`);
    if (el) el.textContent = value;
  }
};

const renderFilters = () => {
  const options = [['all', 'Hammasi', data.stats.total], ...Object.entries(data.types).map(([k, label]) => [k, label, data.stats[k]])];
  filtersEl.innerHTML = options
    .map(
      ([key, label, count]) =>
        `<button class="filter${key === activeType ? ' active' : ''}" data-type="${key}">${escapeHtml(label)}<span class="count">${count}</span></button>`,
    )
    .join('');
};

const renderRows = () => {
  const items = activeType === 'all' ? data.items : data.items.filter((item) => item.type === activeType);
  if (!items.length) {
    rowsEl.innerHTML = '<tr><td colspan="7" class="empty">Hozircha arizalar yo\'q</td></tr>';
    return;
  }
  rowsEl.innerHTML = items
    .map(
      (item) => `
      <tr data-href="${detailUrl(item)}">
        <td><span class="badge" data-type="${item.type}">${escapeHtml(item.typeLabel)}</span></td>
        <td>${item.id}</td>
        <td>${escapeHtml(item.applicant)}</td>
        <td>${escapeHtml(item.summary)}</td>
        <td>${item.username ? `@${escapeHtml(item.username)}` : '<span class="muted">—</span>'}</td>
        <td>${formatDate(item.createdAt)}</td>
        <td><a href="${detailUrl(item)}">Batafsil →</a></td>
      </tr>`,
    )
    .join('');
};

filtersEl.addEventListener('click', (e) => {
  const button = e.target.closest('.filter');
  if (!button) return;
  activeType = button.dataset.type;
  const url = new URL(location.href);
  if (activeType === 'all') url.searchParams.delete('type');
  else url.searchParams.set('type', activeType);
  history.replaceState(null, '', url);
  renderFilters();
  renderRows();
});

rowsEl.addEventListener('click', (e) => {
  const row = e.target.closest('tr[data-href]');
  if (row && !e.target.closest('a')) location.href = row.dataset.href;
});

const load = async () => {
  try {
    data = await fetchJson('/api/applications');
    if (activeType !== 'all' && !data.types[activeType]) activeType = 'all';
    renderStats();
    renderFilters();
    renderRows();
    document.getElementById('updated').textContent = `Yangilandi: ${formatDate(new Date().toISOString())}`;
  } catch (err) {
    rowsEl.innerHTML = `<tr><td colspan="7" class="empty error">${escapeHtml(err.message)}</td></tr>`;
  }
};

load();
// Yangi arizalar paydo bo'lishi uchun har 30 soniyada yangilanadi
setInterval(load, 30000);
