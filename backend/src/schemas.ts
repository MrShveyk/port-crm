import type { FastifySchema } from 'fastify';

function object(properties: Record<string, object>, required = Object.keys(properties)) {
  return { type: 'object', properties, required, additionalProperties: false };
}

function list(items: object) {
  return { type: 'array', items };
}

const id = { type: 'integer', minimum: 1, maximum: 2147483647 };
const name = { type: 'string', pattern: '\\S' };
const count = { type: 'integer', minimum: 0 };

const destination = object({ id, name });
const ship = object({ id, name, vehicleCapacity: count, cargoCapacity: count });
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
