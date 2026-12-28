BEGIN;

CREATE TYPE passenger_kind AS ENUM ('cargo', 'vehicle');
CREATE TYPE vehicle_type AS ENUM ('car', 'truck', 'tractor');

CREATE TABLE destinations (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL CHECK (name = btrim(name) AND name <> '')
);

CREATE TABLE ships (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE CHECK (btrim(name) <> ''),
    vehicle_capacity INTEGER NOT NULL CHECK (vehicle_capacity >= 0),
    cargo_capacity INTEGER NOT NULL CHECK (cargo_capacity >= 0)
);

CREATE TABLE trips (
    id UUID PRIMARY KEY DEFAULT gen_random_UUID(),
    destination_id INTEGER NOT NULL REFERENCES destinations,
    ship_id INTEGER NOT NULL REFERENCES ships
);

CREATE INDEX trips_destination_idx ON trips (destination_id);
CREATE INDEX trips_ship_idx ON trips (ship_id);

CREATE TABLE passengers (
    id UUID PRIMARY KEY DEFAULT gen_random_UUID(),
    trip_id UUID NOT NULL REFERENCES trips ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (btrim(name) <> ''),
    kind passenger_kind NOT NULL,
    vehicle_type vehicle_type
);

CREATE INDEX passengers_trip_idx ON passengers (trip_id);

COMMIT;
