import postgres from 'postgres';

export const PG_ERRORS = {
  FOREIGN_KEY_VIOLATION: '23503',
} as const;

export function createDb(schema = 'public') {
  return postgres({
    host: process.env.POSTGRES_HOST ?? '127.0.0.1',
    port: Number(process.env.POSTGRES_PORT ?? 5432),
    database: 'port',
    username: 'port',
    password: process.env.POSTGRES_PASSWORD ?? 'port_dev',
    connect_timeout: 5,
    transform: postgres.camel,
    connection: { search_path: schema },
  });
}
