import { BUTTONS } from '../keyboards/main.js';
import { enterApplication } from '../scenes/common.js';
import { CHILD_BENEFIT_SCENE, DIVORCE_SCENE, LAND_TAX_SCENE } from '../scenes/ids.js';

export const registerApplicationHandlers = (bot) => {
  bot.hears(BUTTONS.divorce, (ctx) => enterApplication(ctx, DIVORCE_SCENE));
  bot.hears(BUTTONS.childBenefit, (ctx) => enterApplication(ctx, CHILD_BENEFIT_SCENE));
  bot.hears(BUTTONS.landTax, (ctx) => enterApplication(ctx, LAND_TAX_SCENE));
};
