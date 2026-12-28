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

export type PassengerInput = {
  name: string;
  kind: 'cargo' | 'vehicle';
  vehicleType?: 'car' | 'truck' | 'tractor' | null;
};
type Passenger = Required<PassengerInput> & { id: string; tripId: string };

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

export function listPassengers(sql: ISql, tripId: string) {
  return sql<Passenger[]>`
    SELECT id, trip_id, name, kind, vehicle_type
    FROM passengers
    WHERE trip_id = ${tripId}
    ORDER BY name, id
  `;
}

export async function findPassenger(sql: ISql, id: string) {
  const [passenger] = await sql<Passenger[]>`
    SELECT id, trip_id, name, kind, vehicle_type
    FROM passengers
    WHERE id = ${id}
  `;
  return passenger;
}

export async function insertPassenger(sql: ISql, tripId: string, input: PassengerInput) {
  const [passenger] = await sql<[Passenger]>`
    INSERT INTO passengers (trip_id, name, kind, vehicle_type)
    VALUES (${tripId}, ${input.name.trim()}, ${input.kind}, ${input.vehicleType ?? null})
    RETURNING id, trip_id, name, kind, vehicle_type
  `;
  return passenger;
}

export async function updatePassenger(sql: ISql, id: string, input: PassengerInput) {
  const [passenger] = await sql<Passenger[]>`
    UPDATE passengers
    SET name = ${input.name.trim()}, kind = ${input.kind}, vehicle_type = ${input.vehicleType ?? null}
    WHERE id = ${id}
    RETURNING id, trip_id, name, kind, vehicle_type
  `;
  return passenger;
}

export async function movePassenger(sql: ISql, id: string, targetId: string) {
  const [passenger] = await sql<Passenger[]>`
    UPDATE passengers SET trip_id = ${targetId}
    WHERE id = ${id}
    RETURNING id, trip_id, name, kind, vehicle_type
  `;
  return passenger;
}

export function deletePassenger(sql: ISql, id: string) {
  return sql`DELETE FROM passengers WHERE id = ${id}`;
}
