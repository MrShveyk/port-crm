import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import * as schema from './schemas.ts';

export function registerRoutes(app: FastifyInstance, sql: Sql) {
  app.get('/destinations', {
    schema: {
      tags: ['Справочники'], summary: 'Пункты назначения',
      response: { 200: schema.list(schema.destination) },
    },
  }, async () => sql`SELECT id, name FROM destinations ORDER BY name`);

  app.post<{ Body: { name: string } }>('/destinations', {
    schema: {
      tags: ['Справочники'], summary: 'Добавить пункт назначения', body: schema.destinationBody,
      response: { 201: schema.destination, 400: schema.error },
    },
  }, async (request, reply) => {
    const name = request.body.name.trim();
    const [port] = await sql`INSERT INTO destinations (name) VALUES (${name}) RETURNING *`;
    return reply.code(201).send(port);
  });

  app.get('/ships', {
    schema: {
      tags: ['Справочники'], summary: 'Паромы',
      response: { 200: schema.list(schema.ship) },
    },
  }, async () => sql`SELECT * FROM ships ORDER BY name`);
}
