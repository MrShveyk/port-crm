import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import { createDestination, listDestinations, listShips } from './queries.ts';
import * as schema from './schemas.ts';

export function registerRoutes(app: FastifyInstance, sql: Sql) {
  app.get('/destinations', {
    schema: {
      tags: ['Справочники'], summary: 'Пункты назначения',
      response: { 200: schema.list(schema.destination) },
    },
  }, async () => listDestinations(sql));

  app.post<{ Body: { name: string } }>('/destinations', {
    schema: {
      tags: ['Справочники'], summary: 'Добавить пункт назначения', body: schema.destinationBody,
      response: { 201: schema.destination, 400: schema.error },
    },
  }, async (request, reply) => {
    const destination = await createDestination(sql, request.body.name.trim());
    return reply.code(201).send(destination);
  });

  app.get('/ships', {
    schema: {
      tags: ['Справочники'], summary: 'Паромы',
      response: { 200: schema.list(schema.ship) },
    },
  }, async () => listShips(sql));
}
