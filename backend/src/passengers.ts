import type { FastifyReply, FastifyRequest } from 'fastify';
import postgres, { type ISql, type Sql } from 'postgres';
import { PG_ERRORS } from './db.ts';
import { ApiError } from './error.ts';
import * as queries from './queries.ts';
import { checkCapacity, getTrip } from './trips.ts';

export type { PassengerInput } from './queries.ts';

export function sendPassengerError(error: unknown, _request: FastifyRequest, reply: FastifyReply) {
  if (error instanceof postgres.PostgresError && error.code === PG_ERRORS.FOREIGN_KEY_VIOLATION) {
    error = new ApiError(404, 'TRIP_NOT_FOUND', 'Рейс не найден.');
  }
  if (!(error instanceof ApiError)) throw error;
  reply.code(error.statusCode).send({ code: error.code, message: error.message });
}

function checkPassenger({ kind, vehicleType }: queries.PassengerInput) {
  if (kind === 'vehicle' && vehicleType == null) {
    throw new ApiError(400, 'VEHICLE_TYPE_REQUIRED', 'Укажите тип автомобиля.');
  }
  if (kind === 'cargo' && vehicleType != null) {
    throw new ApiError(400, 'UNEXPECTED_VEHICLE_TYPE', 'Для груза нельзя указывать тип автомобиля.');
  }
}

export async function listPassengers(sql: ISql, tripId: string) {
  const passengers = await queries.listPassengers(sql, tripId);
  // Только для пустого списка нужно отличить пустой рейс от несуществующего.
  if (!passengers.length) await getTrip(sql, tripId);
  return passengers;
}

export async function getPassenger(sql: ISql, id: string) {
  const passenger = await queries.findPassenger(sql, id);
  if (!passenger) throw new ApiError(404, 'PASSENGER_NOT_FOUND', 'Запись не найдена.');
  return passenger;
}

export function addPassenger(sql: Sql, tripId: string, input: queries.PassengerInput) {
  checkPassenger(input);
  return sql.begin(async tx => {
    const passenger = await queries.insertPassenger(tx, tripId, input);
    // Проверяем итоговую загрузку до COMMIT. При ошибке postgres.js откатит запись.
    checkCapacity(await getTrip(tx, tripId));
    return passenger;
  });
}

export function updatePassenger(sql: Sql, id: string, input: queries.PassengerInput) {
  checkPassenger(input);
  return sql.begin(async tx => {
    const passenger = await queries.updatePassenger(tx, id, input);
    if (!passenger) throw new ApiError(404, 'PASSENGER_NOT_FOUND', 'Запись не найдена.');
    checkCapacity(await getTrip(tx, passenger.tripId));
    return passenger;
  });
}

export function movePassenger(sql: Sql, id: string, targetId: string) {
  return sql.begin(async tx => {
    const { tripId } = await getPassenger(tx, id);
    if (tripId === targetId.toLowerCase()) {
      throw new ApiError(409, 'SAME_TRIP', 'Выберите другой рейс.');
    }
    const source = await getTrip(tx, tripId);
    const target = await getTrip(tx, targetId);
    if (source.destinationId !== target.destinationId) {
      throw new ApiError(409, 'DESTINATION_MISMATCH', 'У рейсов разные пункты назначения.');
    }
    const passenger = await queries.movePassenger(tx, id, targetId);
    checkCapacity(await getTrip(tx, targetId));
    return passenger;
  });
}

export async function deletePassenger(sql: ISql, id: string) {
  const result = await queries.deletePassenger(sql, id);
  if (!result.count) throw new ApiError(404, 'PASSENGER_NOT_FOUND', 'Запись не найдена.');
}
