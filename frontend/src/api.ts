import type { Destination, Passenger, PassengerInput, Ship, Trip, TripInput } from './types';

export function errorMessage(error: unknown) {
  return error instanceof Error && !(error instanceof TypeError)
    ? error.message
    : 'Нет связи с сервером. Проверьте подключение и повторите попытку.';
}

async function request<T>(path: string, method = 'GET', body?: object): Promise<T> {
  const response = await fetch('/api' + path, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => null);

  if (!response.ok || data === null) {
    throw new Error(data?.message || 'Сервер не ответил. Повторите попытку.');
  }

  return data;
}

export const api = {
  trips: () => request<Trip[]>('/trips'),
  ships: () => request<Ship[]>('/ships'),
  destinations: () => request<Destination[]>('/destinations'),
  addDestination: (name: string) => request<Destination>('/destinations', 'POST', { name }),
  createTrip: (input: TripInput) => request<Trip>('/trips', 'POST', input),
  updateTrip: (id: string, input: TripInput) => request<Trip>('/trips/' + id, 'PUT', input),
  deleteTrip: (id: string) => request<void>('/trips/' + id, 'DELETE'),
  passengers: (tripId: string) => request<Passenger[]>(`/trips/${tripId}/passengers`),
  addPassenger: (tripId: string, input: PassengerInput) =>
    request<Passenger>(`/trips/${tripId}/passengers`, 'POST', input),
  updatePassenger: (id: string, input: PassengerInput) =>
    request<Passenger>('/passengers/' + id, 'PUT', input),
  deletePassenger: (id: string) => request<void>('/passengers/' + id, 'DELETE'),
  movePassenger: (id: string, tripId: string) =>
    request<Passenger>(`/passengers/${id}/trip`, 'PATCH', { tripId }),
};
