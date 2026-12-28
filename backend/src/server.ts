import { buildApp } from './app.ts';
import { createDb } from './db.ts';

const app = await buildApp(createDb(), true);

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => app.close());
}

try {
  await app.listen({
    host: process.env.HOST ?? '127.0.0.1',
    port: Number(process.env.PORT ?? 3000),
  });
} catch (error) {
  app.log.error(error);
  await app.close();
  process.exitCode = 1;
}
