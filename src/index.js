import { Telegraf } from 'telegraf';
import { config } from './config/index.js';
import { registerCommands } from './commands/index.js';
import { registerHandlers } from './handlers/message.js';
import { registerScenes } from './scenes/index.js';
import { startAdminServer } from './admin/server.js';
import { prisma } from './db/prisma.js';

const RETRY_DELAY_MS = 5000;

const bot = new Telegraf(config.botToken);

registerScenes(bot);
registerCommands(bot);
registerHandlers(bot);

bot.catch((err, ctx) => {
  console.error(`Xatolik (${ctx.updateType}):`, err);
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let stopping = false;

const start = async () => {
  while (!stopping) {
    try {
      await bot.launch(() => console.log('Bot ishga tushdi'));
      return;
    } catch (err) {
      if (stopping) return;
      console.error(`Telegram serveriga ulanib bo'lmadi (${err.code ?? err.message}). ${RETRY_DELAY_MS / 1000} soniyadan keyin qayta urinish...`);
      await sleep(RETRY_DELAY_MS);
    }
  }
};

const adminServer = startAdminServer();

const shutdown = (signal) => {
  stopping = true;
  adminServer.close();
  prisma.$disconnect();
  try {
    bot.stop(signal);
  } catch {
    process.exit(0);
  }
};

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));

start();
