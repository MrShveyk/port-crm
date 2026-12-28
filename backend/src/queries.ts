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

export type TripInput = { destinationId: number; shipId: number };
export type Trip = TripInput & {
  id: string;
  shipName: string;
  destinationName: string;
  vehicleCapacity: number;
  cargoCapacity: number;
  vehicleUsed: number;
  cargoUsed: number;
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

export function listTrips(sql: ISql, id?: string) {
  return sql<Trip[]>`
    SELECT t.id, t.destination_id, t.ship_id, d.name AS destination_name, s.name AS ship_name,
           s.vehicle_capacity, s.cargo_capacity,
           sum(CASE p.vehicle_type
                 WHEN 'car' THEN 1
                 WHEN 'truck' THEN 2
                 WHEN 'tractor' THEN 3
                 ELSE 0
               END)::int AS vehicle_used,
           (count(*) FILTER (WHERE p.kind = 'cargo'))::int AS cargo_used
    FROM trips t
    JOIN destinations d ON d.id = t.destination_id
    JOIN ships s ON s.id = t.ship_id
    LEFT JOIN passengers p ON p.trip_id = t.id
    ${id ? sql`WHERE t.id = ${id}` : sql``}
    GROUP BY t.id, d.id, s.id
    ORDER BY t.id
  `;
}

export async function insertTrip(sql: ISql, input: TripInput) {
  const [trip] = await sql<[{ id: string }]>`
    INSERT INTO trips (destination_id, ship_id)
    VALUES (${input.destinationId}, ${input.shipId})
    RETURNING id
  `;
  return trip.id;
}

export function updateTrip(sql: ISql, id: string, input: TripInput) {
  return sql`
    UPDATE trips
    SET destination_id = ${input.destinationId}, ship_id = ${input.shipId}
    WHERE id = ${id}
  `;
}

export function deleteTrip(sql: ISql, id: string) {
  return sql`DELETE FROM trips WHERE id = ${id}`;
}
