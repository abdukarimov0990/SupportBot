import { startAdminServer } from './server.js';
import { prisma } from '../db/prisma.js';

const server = startAdminServer();

const shutdown = () => server.close(async () => {
  await prisma.$disconnect();
  process.exit(0);
});
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
