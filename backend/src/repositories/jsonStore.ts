import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DatabaseSchema } from '../models/types.js';
import { createSeedData } from '../data/seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'runtime-db.json');

export class JsonRepository {
  private cache: DatabaseSchema | null = null;

  async init(): Promise<void> {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      const raw = await fs.readFile(DB_FILE, 'utf8');
      this.cache = JSON.parse(raw) as DatabaseSchema;
    } catch {
      this.cache = createSeedData();
      await this.persist();
    }
  }

  async read(): Promise<DatabaseSchema> {
    if (!this.cache) {
      await this.init();
    }
    return this.cache!;
  }

  async write(updater: (db: DatabaseSchema) => DatabaseSchema | void): Promise<DatabaseSchema> {
    const db = await this.read();
    const result = updater(db);
    if (result) {
      this.cache = result;
    }
    await this.persist();
    return this.cache!;
  }

  private async persist(): Promise<void> {
    if (!this.cache) return;
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(this.cache, null, 2), 'utf8');
  }
}

export const dbRepo = new JsonRepository();
