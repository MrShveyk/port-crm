import type { FastifyReply, FastifyRequest } from 'fastify';
import postgres, { type ISql, type Sql } from 'postgres';
import { PG_ERRORS } from './db.ts';
import * as queries from './queries.ts';
import { ApiError } from './error.ts';

export { listTrips, type TripInput } from './queries.ts';

export type TripLoad = Pick<queries.Trip, 'vehicleCapacity' | 'cargoCapacity' | 'vehicleUsed' | 'cargoUsed'>;

export function checkCapacity(trip: TripLoad) {
  if (trip.vehicleUsed > trip.vehicleCapacity) {
    throw new ApiError(409, 'VEHICLE_CAPACITY_EXCEEDED', 'На пароме не хватает машиномест.');
  }
  if (trip.cargoUsed > trip.cargoCapacity) {
    throw new ApiError(409, 'CARGO_CAPACITY_EXCEEDED', 'На пароме не хватает грузовых ячеек.');
  }
}

export async function getTrip(sql: ISql, id: string) {
  const [trip] = await queries.listTrips(sql, id);
  if (!trip) throw new ApiError(404, 'TRIP_NOT_FOUND', 'Рейс не найден.');
  return trip;
}

export function sendTripError(error: unknown, _request: FastifyRequest, reply: FastifyReply) {
  if (!(error instanceof ApiError)) throw error;
  reply.code(error.statusCode).send({ code: error.code, message: error.message });
}

function handleTripWriteError(error: unknown): never {
  if (error instanceof postgres.PostgresError && error.code === PG_ERRORS.FOREIGN_KEY_VIOLATION) {
    throw new ApiError(404, 'REFERENCE_NOT_FOUND', 'Паром или пункт назначения не найден.');
  }
  throw error;
}

export function createTrip(sql: Sql, input: queries.TripInput) {
  return sql.begin(async tx => {
    const id = await queries.insertTrip(tx, input);
    return getTrip(tx, id);
  }).catch(handleTripWriteError);
}

export function updateTrip(sql: Sql, id: string, input: queries.TripInput) {
  return sql.begin(async tx => {
    await queries.updateTrip(tx, id, input);
    const trip = await getTrip(tx, id);
    checkCapacity(trip);
    return trip;
  }).catch(handleTripWriteError);
}

export async function deleteTrip(sql: ISql, id: string) {
  const result = await queries.deleteTrip(sql, id);
  if (!result.count) throw new ApiError(404, 'TRIP_NOT_FOUND', 'Рейс не найден.');
}
