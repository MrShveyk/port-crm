import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import type { Sql } from 'postgres';

export async function buildApp(sql: Sql, logger = false) {
  const app = Fastify({
    logger,
    ajv: { customOptions: { removeAdditional: false, coerceTypes: false } },
  });

  await app.register(swagger, {
    openapi: { info: { title: 'Порт', version: '1.0.0' } },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  app.addHook('onClose', async () => sql.end());
  return app;
}
