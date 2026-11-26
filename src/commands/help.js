import { mainMenu } from '../keyboards/main.js';

export const helpCommand = (ctx) =>
  ctx.reply(
    "Mavjud buyruqlar:\n/start - Botni ishga tushirish\n/help - Yordam\n\nAriza yozish uchun menyudan kerakli turni tanlang.",
    mainMenu,
  );
