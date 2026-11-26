import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import { UPLOADS_DIR, getApplication, readApplications } from '../storage/applications.js';

const PUBLIC_DIR = path.join(import.meta.dirname, 'public');

export const APPLICATION_TYPES = {
  divorce: 'Ajrim arizasi',
  child_benefit: 'Bolalar puli',
  land_tax: "Yer solig'i",
};

const applicantName = (type, item) => (type === 'child_benefit' ? item.parentFullName : item.fullName);

const summary = (type, item) => {
  if (type === 'divorce') return `MFY: ${item.mfy}`;
  if (type === 'child_benefit') return `Bolalar soni: ${item.children?.length ?? 0}`;
  return `${item.hectares} gektar`;
};

const loadAll = async () => {
  const groups = await Promise.all(
    Object.keys(APPLICATION_TYPES).map(async (type) =>
      (await readApplications(type)).map((item) => ({ type, typeLabel: APPLICATION_TYPES[type], ...item })),
    ),
  );
  return groups.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const createAdminApp = () => {
  const app = express();

  app.get('/api/applications', async (req, res, next) => {
    try {
      const all = await loadAll();
      const stats = { total: all.length };
      for (const type of Object.keys(APPLICATION_TYPES)) {
        stats[type] = all.filter((item) => item.type === type).length;
      }
      const items = all.map((item) => ({
        type: item.type,
        typeLabel: item.typeLabel,
        id: item.id,
        applicant: applicantName(item.type, item),
        summary: summary(item.type, item),
        username: item.username,
        createdAt: item.createdAt,
      }));
      res.json({ types: APPLICATION_TYPES, stats, items });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/applications/:type/:id', async (req, res, next) => {
    const { type, id } = req.params;
    if (!APPLICATION_TYPES[type]) return res.status(404).json({ error: 'Ariza turi topilmadi' });
    try {
      const item = await getApplication(type, id);
      if (!item) return res.status(404).json({ error: 'Ariza topilmadi' });
      res.json({ type, typeLabel: APPLICATION_TYPES[type], ...item });
    } catch (err) {
      next(err);
    }
  });

  app.use('/uploads', express.static(UPLOADS_DIR, { dotfiles: 'deny' }));
  app.use(express.static(PUBLIC_DIR));

  app.use((err, req, res, _next) => {
    console.error('Admin panel xatoligi:', err);
    res.status(500).json({ error: 'Serverda xatolik yuz berdi' });
  });

  return app;
};

export const startAdminServer = () => {
  const port = Number(process.env.ADMIN_PORT) || 3000;
  // Login yo'q, shuning uchun panel faqat shu kompyuterdan ochiladi
  const host = process.env.ADMIN_HOST || '127.0.0.1';
  return createAdminApp().listen(port, host, () => {
    console.log(`Admin panel: http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
  });
};
