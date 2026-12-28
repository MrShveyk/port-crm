import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import { createDestination, listDestinations, listShips } from './queries.ts';
import { createTrip, deleteTrip, getTrip, listTrips, sendTripError, updateTrip, type TripInput } from './trips.ts';
import * as schemas from './schemas.ts';

type ById = { Params: { id: string } };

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

  app.get('/trips', { schema: schemas.listTrips }, async () => listTrips(sql));

  app.get<ById>(
    '/trips/:id',
    { schema: schemas.getTrip, errorHandler: sendTripError },
    async request => getTrip(sql, request.params.id),
  );

  app.post<{ Body: TripInput }>(
    '/trips',
    { schema: schemas.createTrip, errorHandler: sendTripError },
    async (request, reply) => {
      const trip = await createTrip(sql, request.body);
      return reply.code(201).send(trip);
    },
  );

  app.put<ById & { Body: TripInput }>(
    '/trips/:id',
    { schema: schemas.updateTrip, errorHandler: sendTripError },
    async request => updateTrip(sql, request.params.id, request.body),
  );

  app.delete<ById>(
    '/trips/:id',
    { schema: schemas.deleteTrip, errorHandler: sendTripError },
    async (request, reply) => {
      await deleteTrip(sql, request.params.id);
      return reply.code(204).send();
    },
  );
}
