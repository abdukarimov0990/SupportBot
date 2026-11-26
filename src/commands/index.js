import { startCommand } from './start.js';
import { helpCommand } from './help.js';

export const registerCommands = (bot) => {
  bot.start(startCommand);
  bot.help(helpCommand);
};
