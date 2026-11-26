import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const DATA_DIR = path.resolve('data');

export const readJson = async (file) => {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
};
