import 'dotenv/config';

if (!process.env.BOT_TOKEN) {
  throw new Error('BOT_TOKEN .env faylida topilmadi');
}

export const config = {
  botToken: process.env.BOT_TOKEN,
};
