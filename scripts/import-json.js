// data/*.json fayllardagi eski arizalarni PostgreSQL bazasiga ko'chiradi.
// Qayta ishga tushirilsa, allaqachon ko'chirilgan arizalar (userId + createdAt bo'yicha) o'tkazib yuboriladi.
import path from 'node:path';
import { prisma } from '../src/db/prisma.js';
import { DATA_DIR, readJson } from './json.js';
import { saveApplication } from '../src/storage/applications.js';

const MODELS = {
  divorce: prisma.divorceApplication,
  child_benefit: prisma.childBenefitApplication,
  land_tax: prisma.landTaxApplication,
};

for (const [type, model] of Object.entries(MODELS)) {
  const items = await readJson(path.join(DATA_DIR, `${type}.json`));
  let imported = 0;
  for (const item of items.sort((a, b) => a.id - b.id)) {
    const exists = await model.findFirst({
      where: { userId: BigInt(item.userId), createdAt: new Date(item.createdAt) },
      select: { id: true },
    });
    if (exists) continue;
    const { id: _oldId, ...application } = item;
    await saveApplication(type, application);
    imported += 1;
  }
  console.log(`${type}: ${items.length} ta arizadan ${imported} tasi ko'chirildi`);
}

await prisma.$disconnect();
