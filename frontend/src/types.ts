export type Destination = { id: number; name: string };
export type Ship = {
  id: number;
  name: string;
  vehicleCapacity: number;
  cargoCapacity: number;
};

export type TripInput = { destinationId: number; shipId: number };
export type Trip = TripInput & {
  id: string;
  destinationName: string;
  shipName: string;
  vehicleCapacity: number;
  vehicleUsed: number;
  cargoCapacity: number;
  cargoUsed: number;
};

export type VehicleType = 'car' | 'truck' | 'tractor';
export type PassengerInput = {
  name: string;
  kind: 'cargo' | 'vehicle';
  vehicleType: VehicleType | null;
};
export type Passenger = PassengerInput & { id: string; tripId: string };
