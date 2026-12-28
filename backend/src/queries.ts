import type { ISql } from 'postgres';

type Destination = {
  id: number;
  name: string;
};

type Ship = {
  id: number;
  name: string;
  vehicleCapacity: number;
  cargoCapacity: number;
};

export function listDestinations(sql: ISql) {
  return sql<Destination[]>`
    SELECT id, name
    FROM destinations
    ORDER BY name
  `;
}

export async function createDestination(sql: ISql, name: string) {
  const [destination] = await sql<[Destination]>`
    INSERT INTO destinations (name)
    VALUES (${name})
    RETURNING id, name
  `;
  return destination;
}

export function listShips(sql: ISql) {
  return sql<Ship[]>`
    SELECT id, name, vehicle_capacity, cargo_capacity
    FROM ships
    ORDER BY name
  `;
}
