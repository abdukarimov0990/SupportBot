import { message } from 'telegraf/filters';
import { mainMenu } from '../keyboards/main.js';
import { registerApplicationHandlers } from './applications.js';

export const registerHandlers = (bot) => {
  registerApplicationHandlers(bot);

  bot.on(message('text'), (ctx) =>
    ctx.reply("Iltimos, quyidagi menyudan ariza turini tanlang 👇", mainMenu),
  );
};
