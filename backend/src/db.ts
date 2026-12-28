import postgres from 'postgres';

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
