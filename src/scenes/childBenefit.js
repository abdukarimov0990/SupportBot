import { Scenes } from 'telegraf';
import { CHILD_BUTTONS, cancelMenu, childMenu, mainMenu } from '../keyboards/main.js';
import { CHILD_BENEFIT_SCENE } from './ids.js';
import { addCommonHandlers } from './common.js';
import { downloadTelegramFile, saveApplication } from '../storage/applications.js';

export { CHILD_BENEFIT_SCENE };

const isFullName = (text) => Boolean(text) && text.split(/\s+/).length >= 2;
const isPdf = (doc) => doc?.mime_type === 'application/pdf' || /\.pdf$/i.test(doc?.file_name ?? '');

const askParentName = (ctx) => ctx.reply('1-savol. Ism va familiyangizni kiriting:\n(masalan: Aliyev Vali)', cancelMenu);
const askChildName = (ctx) => {
  const number = ctx.wizard.state.application.children.length + 1;
  return ctx.reply(`2-savol. ${number}-bolangizning ism va familiyasini kiriting:`, cancelMenu);
};
const askCertificate = (ctx) => {
  const { children } = ctx.wizard.state.application;
  const index = ctx.wizard.state.certificateIndex;
  return ctx.reply(
    `3-savol. "${children[index].fullName}" ning tug'ilganlik haqidagi guvohnomasini (metrikasini) PDF shaklda yuboring (${index + 1}/${children.length}):`,
    cancelMenu,
  );
};

// Har bir bolaning metrikasini yuklab olib, arizani JSON ga saqlaydi
const finish = async (ctx) => {
  const { id: userId, username } = ctx.from;
  const { parentFullName, children } = ctx.wizard.state.application;
  try {
    const savedChildren = [];
    for (const [i, child] of children.entries()) {
      const path = await downloadTelegramFile(ctx, child.fileId, `child_benefit_${userId}_${Date.now()}_${i + 1}.pdf`);
      savedChildren.push({ fullName: child.fullName, birthCertificate: { fileId: child.fileId, path } });
    }
    const record = await saveApplication('child_benefit', {
      userId,
      username: username ?? null,
      parentFullName,
      children: savedChildren,
    });
    await ctx.reply(
      `✅ Bolalar puli olish uchun arizangiz qabul qilindi!\nAriza raqami: ${record.id}\nBolalar soni: ${savedChildren.length}`,
      mainMenu,
    );
  } catch (err) {
    console.error('Bolalar puli arizasini saqlashda xatolik:', err);
    await ctx.reply("Arizani saqlashda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring.", mainMenu);
  }
  return ctx.scene.leave();
};

export const childBenefitScene = new Scenes.WizardScene(
  CHILD_BENEFIT_SCENE,
  // 0: boshlash
  async (ctx) => {
    ctx.wizard.state.application = { children: [] };
    await askParentName(ctx);
    return ctx.wizard.next();
  },
  // 1: ota-onaning ism familiyasi
  async (ctx) => {
    const text = ctx.message?.text?.trim();
    if (!isFullName(text)) {
      return ctx.reply("Iltimos, ism va familiyangizni matn ko'rinishida kiriting (masalan: Aliyev Vali).");
    }
    ctx.wizard.state.application.parentFullName = text;
    await askChildName(ctx);
    return ctx.wizard.next();
  },
  // 2: bolaning ism familiyasi
  async (ctx) => {
    const text = ctx.message?.text?.trim();
    if (!isFullName(text) || Object.values(CHILD_BUTTONS).includes(text)) {
      return ctx.reply("Iltimos, bolaning ism va familiyasini matn ko'rinishida kiriting (masalan: Aliyev Ali).");
    }
    const { children } = ctx.wizard.state.application;
    children.push({ fullName: text });
    await ctx.reply(
      `Qo'shildi: ${text}\nJami bolalar: ${children.length}\n\nYana bola qo'shasizmi yoki davom etasizmi?`,
      childMenu,
    );
    return ctx.wizard.next();
  },
  // 3: "Bola qo'shish" yoki "Davom etish"
  async (ctx) => {
    const text = ctx.message?.text;
    if (text === CHILD_BUTTONS.addChild) {
      await askChildName(ctx);
      return ctx.wizard.selectStep(2);
    }
    if (text === CHILD_BUTTONS.continue) {
      ctx.wizard.state.certificateIndex = 0;
      await askCertificate(ctx);
      return ctx.wizard.next();
    }
    return ctx.reply('Iltimos, quyidagi tugmalardan birini tanlang 👇', childMenu);
  },
  async (ctx) => {
    const doc = ctx.message?.document;
    if (!isPdf(doc)) {
      return ctx.reply('Iltimos, metrikani faqat PDF formatida (fayl sifatida) yuboring.');
    }
    const { state } = ctx.wizard;
    const { children } = state.application;
    children[state.certificateIndex].fileId = doc.file_id;
    state.certificateIndex += 1;

    if (state.certificateIndex < children.length) {
      return askCertificate(ctx);
    }
    return finish(ctx);
  },
);

addCommonHandlers(childBenefitScene);
