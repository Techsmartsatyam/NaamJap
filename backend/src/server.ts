import { createApp } from './app.js';
import { env } from './config/env.js';
import { dbRepo } from './repositories/jsonStore.js';

async function main() {
  await dbRepo.init();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Radha Naam Backend (Demo v0.1) listening on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error('Failed to start backend:', err);
  process.exit(1);
});
