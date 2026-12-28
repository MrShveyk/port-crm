import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import { createDestination, listDestinations, listShips } from './queries.ts';
import * as schemas from './schemas.ts';

export function registerRoutes(app: FastifyInstance, sql: Sql) {
  app.get('/destinations', { schema: schemas.listDestinations }, async () => listDestinations(sql));

  app.post<{ Body: { name: string } }>(
    '/destinations',
    { schema: schemas.createDestination },
    async (request, reply) => {
      const destination = await createDestination(sql, request.body.name.trim());
      return reply.code(201).send(destination);
    },
  );

  app.get('/ships', { schema: schemas.listShips }, async () => listShips(sql));
}
