import { message } from 'telegraf/filters';
import { startCommand } from '../commands/start.js';
import { BUTTONS, CANCEL, mainMenu } from '../keyboards/main.js';
import { CHILD_BENEFIT_SCENE, DIVORCE_SCENE, LAND_TAX_SCENE } from './ids.js';

const MENU_SCENES = {
  [BUTTONS.divorce]: DIVORCE_SCENE,
  [BUTTONS.childBenefit]: CHILD_BENEFIT_SCENE,
  [BUTTONS.landTax]: LAND_TAX_SCENE,
};

// Telegraf scene'ga kirishda shu xabarni scene handlerlaridan qayta o'tkazadi.
// Belgi qo'yilmasa, menyu tugmasi handleri scene'ga qayta-qayta kirib, cheksiz siklga tushadi.
export const enterApplication = (ctx, sceneId) => {
  ctx.state.enteringScene = true;
  return ctx.scene.enter(sceneId);
};

const cancel = async (ctx) => {
  await ctx.scene.leave();
  return ctx.reply('Ariza bekor qilindi.', mainMenu);
};

// Hamma ariza jarayonlari uchun umumiy: bekor qilish, /start va menyu tugmalari.
// Bu handlerlar savol-javob qadamlaridan oldin ishlaydi, shuning uchun tugma matni javob sifatida qabul qilinmaydi.
export const addCommonHandlers = (scene) => {
  scene.hears(CANCEL, cancel);
  scene.command('cancel', cancel);
  scene.command('start', async (ctx) => {
    await ctx.scene.leave();
    return startCommand(ctx);
  });
  scene.hears(Object.keys(MENU_SCENES), (ctx, next) =>
    ctx.state.enteringScene ? next() : enterApplication(ctx, MENU_SCENES[ctx.message.text]),
  );
  scene.on(message('sticker'), (ctx) => ctx.reply("Iltimos, so'ralgan ma'lumotni yuboring."));
};
