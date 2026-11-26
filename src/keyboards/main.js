import { Markup } from 'telegraf';

export const BUTTONS = {
  divorce: '📝 Ajrim arizasi',
  childBenefit: "👶 Bolalar puli olish uchun ariza",
  landTax: "🏡 Yer solig'ini to'lash uchun ariza",
};

export const mainMenu = Markup.keyboard([
  [BUTTONS.divorce],
  [BUTTONS.childBenefit],
  [BUTTONS.landTax],
]).resize();

export const CANCEL = '❌ Bekor qilish';

export const cancelMenu = Markup.keyboard([[CANCEL]]).resize();

export const CHILD_BUTTONS = {
  addChild: "➕ Bola qo'shish",
  continue: '➡️ Davom etish',
};

export const childMenu = Markup.keyboard([
  [CHILD_BUTTONS.addChild, CHILD_BUTTONS.continue],
  [CANCEL],
]).resize();
