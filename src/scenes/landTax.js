import { Scenes } from 'telegraf';
import { cancelMenu, mainMenu } from '../keyboards/main.js';
import { LAND_TAX_SCENE } from './ids.js';
import { addCommonHandlers } from './common.js';
import { downloadTelegramFile, saveApplication } from '../storage/applications.js';

export { LAND_TAX_SCENE };

// Bot API orqali 20 MB dan katta faylni yuklab bo'lmaydi
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MP3_MIME = ['audio/mpeg', 'audio/mp3'];
const MP3_EXT = /\.mp3$/i;

const isFullName = (text) => Boolean(text) && text.split(/\s+/).length >= 2;

const askName = (ctx) => ctx.reply('1/3. Ism va familiyangizni kiriting:\n(masalan: Aliyev Vali)', cancelMenu);
const askHectares = (ctx) => ctx.reply("2/3. Necha gektar yer so'rayapsiz? Faqat raqam kiriting:\n(masalan: 2 yoki 0.5)", cancelMenu);
const askVoice = (ctx) =>
  ctx.reply(
    "3/3. Yeringiz ta'rifi haqida ovozli xabar yuboring.\nOvozli xabar (🎤) yoki MP3 formatdagi audio fayl qabul qilinadi.",
    cancelMenu,
  );

// Ovozli xabar yoki MP3 fayldan file_id va kengaytmani oladi
const extractVoice = (msg) => {
  if (msg.voice) return { file: msg.voice, ext: 'ogg' };
  const media = msg.audio ?? msg.document;
  if (media && (MP3_MIME.includes(media.mime_type) || MP3_EXT.test(media.file_name ?? ''))) {
    return { file: media, ext: 'mp3' };
  }
  return null;
};

const parseHectares = (text) => {
  const value = Number(text?.trim().replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? value : null;
};

export const landTaxScene = new Scenes.WizardScene(
  LAND_TAX_SCENE,
  async (ctx) => {
    ctx.wizard.state.application = {};
    await askName(ctx);
    return ctx.wizard.next();
  },
  async (ctx) => {
    const text = ctx.message?.text?.trim();
    if (!isFullName(text)) {
      return ctx.reply("Iltimos, ism va familiyangizni matn ko'rinishida kiriting (masalan: Aliyev Vali).");
    }
    ctx.wizard.state.application.fullName = text;
    await askHectares(ctx);
    return ctx.wizard.next();
  },
  async (ctx) => {
    const hectares = parseHectares(ctx.message?.text);
    if (hectares === null) {
      return ctx.reply("Iltimos, gektar miqdorini 0 dan katta raqam bilan kiriting (masalan: 2 yoki 0.5).");
    }
    ctx.wizard.state.application.hectares = hectares;
    await askVoice(ctx);
    return ctx.wizard.next();
  },
  async (ctx) => {
    const voice = ctx.message && extractVoice(ctx.message);
    if (!voice) {
      return ctx.reply('Iltimos, ovozli xabar (🎤) yoki MP3 formatdagi fayl yuboring.');
    }
    if (voice.file.file_size > MAX_FILE_SIZE) {
      return ctx.reply("Fayl hajmi 20 MB dan oshmasligi kerak. Iltimos, qisqaroq xabar yuboring.");
    }

    const { id: userId, username } = ctx.from;
    const { file_id: fileId, duration = null } = voice.file;
    try {
      const path = await downloadTelegramFile(ctx, fileId, `land_tax_${userId}_${Date.now()}.${voice.ext}`);
      const record = await saveApplication('land_tax', {
        userId,
        username: username ?? null,
        ...ctx.wizard.state.application,
        landDescriptionVoice: { fileId, duration, path },
      });
      await ctx.reply(`✅ Yer solig'i bo'yicha arizangiz qabul qilindi!\nAriza raqami: ${record.id}`, mainMenu);
    } catch (err) {
      console.error("Yer solig'i arizasini saqlashda xatolik:", err);
      await ctx.reply("Arizani saqlashda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring.", mainMenu);
    }
    return ctx.scene.leave();
  },
);

addCommonHandlers(landTaxScene);
