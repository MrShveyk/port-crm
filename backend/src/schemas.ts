import type { FastifySchema } from 'fastify';

function object(properties: Record<string, object>, required = Object.keys(properties)) {
  return { type: 'object', properties, required, additionalProperties: false };
}

function list(items: object) {
  return { type: 'array', items };
}

const uuid = { type: 'string', format: 'uuid', maxLength: 36 };
const id = { type: 'integer', minimum: 1, maximum: 2147483647 };
const name = { type: 'string', pattern: '\\S' };
const count = { type: 'integer', minimum: 0 };

const shipFields = { vehicleCapacity: count, cargoCapacity: count };
const tripFields = { destinationId: id, shipId: id };

const destination = object({ id, name });
const ship = object({ id, name, ...shipFields });
const error = object({ code: { type: 'string' }, message: { type: 'string' } });

export const listDestinations: FastifySchema = {
  tags: ['Справочники'],
  summary: 'Пункты назначения',
  response: { 200: list(destination) },
};

export const createDestination: FastifySchema = {
  tags: ['Справочники'],
  summary: 'Добавить пункт назначения',
  body: { ...object({ name }), examples: [{ name: 'Сочи' }] },
  response: { 201: destination, 400: error },
};

export const listShips: FastifySchema = {
  tags: ['Справочники'],
  summary: 'Паромы',
  response: { 200: list(ship) },
};

const params = object({ id: uuid });
const tripBody = { ...object(tripFields), examples: [{ destinationId: 1, shipId: 2 }] };
const trip = object({
  id: uuid, ...tripFields, destinationName: name, shipName: name, ...shipFields,
  vehicleUsed: count, cargoUsed: count,
});

export const listTrips: FastifySchema = {
  tags: ['Рейсы'],
  summary: 'Рейсы и их загрузка',
  response: { 200: list(trip) },
};

export const getTrip: FastifySchema = {
  tags: ['Рейсы'],
  summary: 'Рейс',
  params,
  response: { 200: trip, 400: error, 404: error },
};

export const createTrip: FastifySchema = {
  tags: ['Рейсы'],
  summary: 'Добавить рейс',
  body: tripBody,
  response: { 201: trip, 400: error, 404: error },
};

export const updateTrip: FastifySchema = {
  tags: ['Рейсы'],
  summary: 'Изменить рейс',
  params,
  body: tripBody,
  response: { 200: trip, 400: error, 404: error, 409: error },
};

export const deleteTrip: FastifySchema = {
  tags: ['Рейсы'],
  summary: 'Удалить рейс со списком',
  params,
  response: { 204: { type: 'null', description: 'Запись удалена' }, 400: error, 404: error },
};
