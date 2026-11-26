export const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

export const formatDate = (iso) => {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const fetchJson = async (url) => {
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Xatolik: ${res.status}`);
  return data;
};

// JSON dagi "data/uploads/fayl.png" yo'lini panel orqali ochiladigan URL ga aylantiradi
export const uploadUrl = (filePath) => `/uploads/${encodeURIComponent(filePath.split('/').pop())}`;
