import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase, pingDatabase } from './config/database.js';
import { env } from './config/env.js';
import { dbRepo } from './repositories/jsonStore.js';

async function main() {
  // Preserve existing local JSON repository so no demo data or features break
  await dbRepo.init();

  if (env.mongoUri) {
    try {
      await connectDatabase();
      const ok = await pingDatabase();
      console.log(
        ok
          ? `MongoDB Atlas connected & ping verified (db: ${env.mongoDbName})`
          : 'MongoDB Atlas connected but ping check did not return ok=1'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown MongoDB error';
      console.error(`MongoDB Atlas connection failed: ${msg}`);
    }
  } else {
    console.warn('MONGODB_URI is not set in backend/.env — running without MongoDB Atlas connection.');
  }

  const app = createApp();
  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`Radha Naam Backend listening on http://0.0.0.0:${env.port}`);
  });

  const shutdown = async () => {
    server.close();
    await disconnectDatabase();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}

main().catch((err) => {
  console.error('Failed to start backend:', err);
  process.exit(1);
});
