import type { Passenger, Trip } from './types';

export const vehicles = {
  car: { label: 'Легковой', places: 1 },
  truck: { label: 'Грузовик', places: 2 },
  tractor: { label: 'Тягач с прицепом', places: 3 },
};

export function shortId(id: string) {
  return id.slice(-12).toUpperCase();
}

export function tripLabel(trip: Trip) {
  return `${trip.destinationName} — ${trip.shipName} — № ${shortId(trip.id)}`;
}

export function passengerNotice(passenger: Passenger, action: 'добавлен' | 'перенесён') {
  const type = passenger.kind === 'cargo' ? 'Груз' : 'Автомобиль';
  return `${type} «${passenger.name}» ${action} на рейс № ${shortId(passenger.tripId)}.`;
}

export function occupancy(item: Passenger) {
  return item.vehicleType ? vehicles[item.vehicleType].places : 1;
}
