import Fastify from 'fastify';

export function buildApp(logger = false) {
  return Fastify({
    logger,
    ajv: { customOptions: { removeAdditional: false, coerceTypes: false } },
  });
}
