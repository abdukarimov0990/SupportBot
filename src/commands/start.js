import { mainMenu } from '../keyboards/main.js';

export const startCommand = (ctx) => {
  const name = ctx.from?.first_name ?? 'foydalanuvchi';
  return ctx.reply(
    `Assalomu alaykum, ${name}!\n\n` +
      "Bu bot orqali hokimiyatga quyidagi 3 turdagi arizani yozishingiz mumkin:\n\n" +
      '1. Ajrim arizasi\n' +
      '2. Bolalar puli olish uchun ariza\n' +
      "3. Yer solig'ini to'lash uchun ariza\n\n" +
      "Kerakli ariza turini quyidagi menyudan tanlang 👇",
    mainMenu,
  );
};
