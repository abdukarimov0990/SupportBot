import { Scenes } from 'telegraf';
import { cancelMenu, mainMenu } from '../keyboards/main.js';
import { DIVORCE_SCENE } from './ids.js';
import { addCommonHandlers } from './common.js';
import { downloadTelegramFile, saveApplication } from '../storage/applications.js';

export { DIVORCE_SCENE };

const ALLOWED_MIME = { 'image/jpeg': 'jpg', 'image/png': 'png' };
const ALLOWED_EXT = /\.(jpe?g|png)$/i;

const askName = (ctx) => ctx.reply("1/3. Ism va familiyangizni kiriting:\n(masalan: Aliyev Vali)", cancelMenu);
const askMfy = (ctx) => ctx.reply('2/3. Mahalla fuqarolar yig\'ini (MFY) nomini kiriting:', cancelMenu);
const askDocument = (ctx) =>
  ctx.reply(
    "3/3. Ikkala tomonning ham roziligi haqidagi hujjatni yuboring.\nFormat: JPEG, JPG yoki PNG (rasm yoki fayl ko'rinishida).",
    cancelMenu,
  );

// Rasm (photo) yoki rasm-fayl (document) dan file_id va kengaytmani oladi
const extractImage = (msg) => {
  if (msg.photo?.length) {
    const largest = msg.photo[msg.photo.length - 1];
    return { fileId: largest.file_id, ext: 'jpg' };
  }
  if (msg.document) {
    const { file_id, mime_type, file_name = '' } = msg.document;
    if (ALLOWED_MIME[mime_type] && (!file_name || ALLOWED_EXT.test(file_name))) {
      return { fileId: file_id, ext: ALLOWED_MIME[mime_type] };
    }
  }
  return null;
};

export const divorceScene = new Scenes.WizardScene(
  DIVORCE_SCENE,
  async (ctx) => {
    ctx.wizard.state.application = {};
    await askName(ctx);
    return ctx.wizard.next();
  },
  async (ctx) => {
    const text = ctx.message?.text?.trim();
    if (!text || text.split(/\s+/).length < 2) {
      return ctx.reply("Iltimos, ism va familiyangizni matn ko'rinishida kiriting (masalan: Aliyev Vali).");
    }
    ctx.wizard.state.application.fullName = text;
    await askMfy(ctx);
    return ctx.wizard.next();
  },
  async (ctx) => {
    const text = ctx.message?.text?.trim();
    if (!text) {
      return ctx.reply('Iltimos, MFY nomini matn ko\'rinishida kiriting.');
    }
    ctx.wizard.state.application.mfy = text;
    await askDocument(ctx);
    return ctx.wizard.next();
  },
  async (ctx) => {
    const image = ctx.message && extractImage(ctx.message);
    if (!image) {
      return ctx.reply('Iltimos, hujjatni faqat JPEG, JPG yoki PNG formatida yuboring.');
    }

    const { id: userId, username } = ctx.from;
    try {
      const documentPath = await downloadTelegramFile(ctx, image.fileId, `divorce_${userId}_${Date.now()}.${image.ext}`);
      const record = await saveApplication('divorce', {
        userId,
        username: username ?? null,
        ...ctx.wizard.state.application,
        consentDocument: { fileId: image.fileId, path: documentPath },
      });
      await ctx.reply(`✅ Ajrim arizangiz qabul qilindi!\nAriza raqami: ${record.id}`, mainMenu);
    } catch (err) {
      console.error('Ajrim arizasini saqlashda xatolik:', err);
      await ctx.reply("Arizani saqlashda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring.", mainMenu);
    }
    return ctx.scene.leave();
  },
);

addCommonHandlers(divorceScene);
