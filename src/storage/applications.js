import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { prisma } from '../db/prisma.js';

export const DATA_DIR = path.resolve('data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

const common = (row) => ({
  id: row.id,
  userId: row.userId.toString(),
  username: row.username,
  createdAt: row.createdAt.toISOString(),
});

// Har bir ariza turi uchun: bazaga yozish va bazadagi qatorni bot/panel ishlatadigan ko'rinishga keltirish
const repositories = {
  divorce: {
    model: prisma.divorceApplication,
    include: undefined,
    toData: (app) => ({
      fullName: app.fullName,
      mfy: app.mfy,
      consentFileId: app.consentDocument.fileId,
      consentFilePath: app.consentDocument.path,
    }),
    fromRow: (row) => ({
      ...common(row),
      fullName: row.fullName,
      mfy: row.mfy,
      consentDocument: { fileId: row.consentFileId, path: row.consentFilePath },
    }),
  },

  child_benefit: {
    model: prisma.childBenefitApplication,
    include: { children: { orderBy: { position: 'asc' } } },
    toData: (app) => ({
      parentFullName: app.parentFullName,
      children: {
        create: app.children.map((child, i) => ({
          position: i + 1,
          fullName: child.fullName,
          birthCertificateFileId: child.birthCertificate.fileId,
          birthCertificatePath: child.birthCertificate.path,
        })),
      },
    }),
    fromRow: (row) => ({
      ...common(row),
      parentFullName: row.parentFullName,
      children: row.children.map((child) => ({
        fullName: child.fullName,
        birthCertificate: { fileId: child.birthCertificateFileId, path: child.birthCertificatePath },
      })),
    }),
  },

  land_tax: {
    model: prisma.landTaxApplication,
    include: undefined,
    toData: (app) => ({
      fullName: app.fullName,
      hectares: app.hectares,
      voiceFileId: app.landDescriptionVoice.fileId,
      voiceFilePath: app.landDescriptionVoice.path,
      voiceDuration: app.landDescriptionVoice.duration,
    }),
    fromRow: (row) => ({
      ...common(row),
      fullName: row.fullName,
      hectares: row.hectares.toNumber(),
      landDescriptionVoice: { fileId: row.voiceFileId, duration: row.voiceDuration, path: row.voiceFilePath },
    }),
  },
};

const repository = (type) => {
  const repo = repositories[type];
  if (!repo) throw new Error(`Noma'lum ariza turi: ${type}`);
  return repo;
};

export const saveApplication = async (type, { userId, username, createdAt, ...application }) => {
  const repo = repository(type);
  const row = await repo.model.create({
    data: {
      userId: BigInt(userId),
      username: username ?? null,
      ...(createdAt && { createdAt: new Date(createdAt) }),
      ...repo.toData(application),
    },
    include: repo.include,
  });
  return repo.fromRow(row);
};

export const readApplications = async (type) => {
  const repo = repository(type);
  const rows = await repo.model.findMany({ include: repo.include, orderBy: { createdAt: 'desc' } });
  return rows.map(repo.fromRow);
};

export const getApplication = async (type, id) => {
  const repo = repositories[type];
  const numericId = Number(id);
  if (!repo || !Number.isSafeInteger(numericId) || numericId < 1 || numericId > 2147483647) return null;
  const row = await repo.model.findUnique({ where: { id: numericId }, include: repo.include });
  return row && repo.fromRow(row);
};

export const downloadTelegramFile = async (ctx, fileId, fileName) => {
  await mkdir(UPLOADS_DIR, { recursive: true });
  const url = await ctx.telegram.getFileLink(fileId);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Faylni yuklab bo'lmadi: ${res.status}`);
  const filePath = path.join(UPLOADS_DIR, fileName);
  await writeFile(filePath, Buffer.from(await res.arrayBuffer()));
  return path.relative(process.cwd(), filePath);
};
