import { Scenes, session } from 'telegraf';
import { divorceScene } from './divorce.js';
import { childBenefitScene } from './childBenefit.js';
import { landTaxScene } from './landTax.js';

export const registerScenes = (bot) => {
  const stage = new Scenes.Stage([divorceScene, childBenefitScene, landTaxScene]);
  bot.use(session());
  bot.use(stage.middleware());
};
