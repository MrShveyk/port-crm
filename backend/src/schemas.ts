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

const passengerFields = {
  name,
  kind: { type: 'string', enum: ['cargo', 'vehicle'] },
  vehicleType: {
    type: 'string', nullable: true, enum: ['car', 'truck', 'tractor', null],
    description: 'Для автомобиля укажите car, truck или tractor. Для груза оставьте null.',
  },
};
const passengerBody = {
  ...object(passengerFields, ['name', 'kind']),
  examples: [
    { name: 'ГАЗель', kind: 'vehicle', vehicleType: 'truck' },
    { name: 'Запчасти', kind: 'cargo' },
  ],
};
const moveBody = {
  ...object({ tripId: uuid }),
  examples: [{ tripId: '00000000-0000-0000-0000-000000000002' }],
};
const passenger = object({ id: uuid, tripId: uuid, ...passengerFields });

export const listPassengers: FastifySchema = {
  tags: ['Грузы и автомобили'],
  summary: 'Грузы и автомобили на рейсе',
  params,
  response: { 200: list(passenger), 400: error, 404: error },
};

export const addPassenger: FastifySchema = {
  tags: ['Грузы и автомобили'],
  summary: 'Добавить груз или автомобиль',
  params,
  body: passengerBody,
  response: { 201: passenger, 400: error, 404: error, 409: error },
};

export const getPassenger: FastifySchema = {
  tags: ['Грузы и автомобили'],
  summary: 'Груз или автомобиль',
  params,
  response: { 200: passenger, 400: error, 404: error },
};

export const updatePassenger: FastifySchema = {
  tags: ['Грузы и автомобили'],
  summary: 'Изменить груз или автомобиль',
  params,
  body: passengerBody,
  response: { 200: passenger, 400: error, 404: error, 409: error },
};

export const movePassenger: FastifySchema = {
  tags: ['Грузы и автомобили'],
  summary: 'Перенести на другой рейс',
  params,
  body: moveBody,
  response: { 200: passenger, 400: error, 404: error, 409: error },
};

export const deletePassenger: FastifySchema = {
  tags: ['Грузы и автомобили'],
  summary: 'Удалить из списка',
  params,
  response: { 204: { type: 'null', description: 'Запись удалена' }, 400: error, 404: error },
};
