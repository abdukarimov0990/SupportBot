import { escapeHtml, fetchJson, formatDate, uploadUrl } from './common.js';

const contentEl = document.getElementById('content');
const params = new URLSearchParams(location.search);

const fields = (rows) =>
  `<dl class="fields">${rows.map(([label, value]) => `<dt>${escapeHtml(label)}</dt><dd>${value}</dd>`).join('')}</dl>`;

const fileLinks = (url) =>
  `<div class="links"><a href="${url}" target="_blank" rel="noopener">Yangi oynada ochish</a><a href="${url}" download>Yuklab olish</a></div>`;

const section = (title, body) => `<section class="card"><h2>${escapeHtml(title)}</h2>${body}</section>`;

const formatDuration = (seconds) => {
  if (seconds == null) return '<span class="muted">—</span>';
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

const renderers = {
  divorce: (app) => {
    const url = uploadUrl(app.consentDocument.path);
    return (
      section("Ariza ma'lumotlari", fields([
        ['Ism familiya', escapeHtml(app.fullName)],
        ['MFY', escapeHtml(app.mfy)],
      ])) +
      section('Ikkala tomonning roziligi haqidagi hujjat', `
        <a href="${url}" target="_blank" rel="noopener"><img class="doc-image" src="${url}" alt="Rozilik hujjati"></a>
        <div style="margin-top:12px">${fileLinks(url)}</div>`)
    );
  },

  child_benefit: (app) =>
    section("Ariza ma'lumotlari", fields([
      ["Ota-ona ism familiyasi", escapeHtml(app.parentFullName)],
      ['Bolalar soni', app.children.length],
    ])) +
    section('Bolalar va metrikalar', app.children
      .map((child, i) => {
        const url = uploadUrl(child.birthCertificate.path);
        return `
          <div class="child">
            <div class="child-title">${i + 1}. ${escapeHtml(child.fullName)}</div>
            ${fileLinks(url)}
            <details>
              <summary>Metrikani shu yerda ko'rish (PDF)</summary>
              <iframe class="pdf-frame" src="${url}" title="${escapeHtml(child.fullName)} metrikasi"></iframe>
            </details>
          </div>`;
      })
      .join('')),

  land_tax: (app) => {
    const voice = app.landDescriptionVoice;
    const url = uploadUrl(voice.path);
    return (
      section("Ariza ma'lumotlari", fields([
        ['Ism familiya', escapeHtml(app.fullName)],
        ["So'ralgan yer", `${escapeHtml(app.hectares)} gektar`],
      ])) +
      section("Yer ta'rifi (ovozli xabar)", `
        <audio controls preload="metadata" src="${url}"></audio>
        <p class="muted">Davomiyligi: ${formatDuration(voice.duration)}</p>
        ${fileLinks(url)}`)
    );
  },
};

const load = async () => {
  try {
    const type = params.get('type');
    const app = await fetchJson(`/api/applications/${encodeURIComponent(type)}/${encodeURIComponent(params.get('id'))}`);
    document.title = `${app.typeLabel} №${app.id} — Admin panel`;
    document.getElementById('back').href = `/?type=${app.type}`;

    const telegram = app.username
      ? `<a href="https://t.me/${encodeURIComponent(app.username)}" target="_blank" rel="noopener">@${escapeHtml(app.username)}</a>`
      : '<span class="muted">username yo\'q</span>';

    contentEl.innerHTML = `
      <div class="detail-header">
        <h1>Ariza №${app.id}</h1>
        <span class="badge" data-type="${app.type}">${escapeHtml(app.typeLabel)}</span>
      </div>
      ${section('Umumiy', fields([
        ['Ariza turi', escapeHtml(app.typeLabel)],
        ['Ariza raqami', app.id],
        ['Yuborilgan sana', formatDate(app.createdAt)],
        ['Telegram', telegram],
        ['Telegram ID', escapeHtml(app.userId)],
      ]))}
      ${renderers[app.type](app)}`;
  } catch (err) {
    contentEl.innerHTML = `<p class="error">${escapeHtml(err.message)}</p>`;
  }
};

load();
