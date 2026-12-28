function object(properties: Record<string, object>, required = Object.keys(properties)) {
  return { type: 'object', properties, required, additionalProperties: false };
}

const id = { type: 'integer', minimum: 1, maximum: 2147483647 };
const name = { type: 'string', pattern: '\\S' };
const count = { type: 'integer', minimum: 0 };
const shipFields = { vehicleCapacity: count, cargoCapacity: count };

export const destinationBody = { ...object({ name }), examples: [{ name: 'Сочи' }] };

export const destination = object({ id, name });
export const ship = object({ id, name, ...shipFields });

export function list(items: object) {
  return { type: 'array', items };
}

export const error = object({ code: { type: 'string' }, message: { type: 'string' } });
