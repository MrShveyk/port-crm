import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import { createDestination, listDestinations, listShips } from './queries.ts';
import { createTrip, deleteTrip, getTrip, listTrips, sendTripError, updateTrip, type TripInput } from './trips.ts';
import {
  addPassenger, deletePassenger, getPassenger, listPassengers, movePassenger,
  sendPassengerError, updatePassenger, type PassengerInput,
} from './passengers.ts';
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

  app.get<ById>(
    '/trips/:id/passengers',
    { schema: schemas.listPassengers, errorHandler: sendPassengerError },
    async request => listPassengers(sql, request.params.id),
  );

  app.post<ById & { Body: PassengerInput }>(
    '/trips/:id/passengers',
    { schema: schemas.addPassenger, errorHandler: sendPassengerError },
    async (request, reply) => {
      const passenger = await addPassenger(sql, request.params.id, request.body);
      return reply.code(201).send(passenger);
    },
  );

  app.get<ById>(
    '/passengers/:id',
    { schema: schemas.getPassenger, errorHandler: sendPassengerError },
    async request => getPassenger(sql, request.params.id),
  );

  app.put<ById & { Body: PassengerInput }>(
    '/passengers/:id',
    { schema: schemas.updatePassenger, errorHandler: sendPassengerError },
    async request => updatePassenger(sql, request.params.id, request.body),
  );

  app.patch<ById & { Body: { tripId: string } }>(
    '/passengers/:id/trip',
    { schema: schemas.movePassenger, errorHandler: sendPassengerError },
    async request => movePassenger(sql, request.params.id, request.body.tripId),
  );

  app.delete<ById>(
    '/passengers/:id',
    { schema: schemas.deletePassenger, errorHandler: sendPassengerError },
    async (request, reply) => {
      await deletePassenger(sql, request.params.id);
      return reply.code(204).send();
    },
  );
}
