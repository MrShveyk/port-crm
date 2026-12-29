import { useState } from 'react';
import { NativeSelect, Text } from '@mantine/core';
import { api } from '../api';
import { passengerNotice, tripLabel } from '../format';
import type { Passenger, Trip } from '../types';
import { FormModal } from './FormModal';

type Props = {
  passenger: Passenger;
  trips: Trip[];
  onSaved: (message: string) => void;
  onClose: () => void;
};

export function MovePassengerForm({ passenger, trips, onSaved, onClose }: Props) {
  const [targetId, setTargetId] = useState('');
  const others = trips.filter(trip => trip.id !== passenger.tripId);
  const target = others.find(trip => trip.id === targetId);

  async function move() {
    const moved = await api.movePassenger(passenger.id, targetId);
    onSaved(passengerNotice(moved, 'перенесён'));
  }

  return (
    <FormModal title="Перенести на другой рейс" description={passenger.name} submit="Перенести"
      disabled={!target} onClose={onClose} onSubmit={move}>
      {others.length ? (
        <NativeSelect label="Новый рейс" value={targetId} onChange={event => setTargetId(event.currentTarget.value)}>
          <option disabled value="">Выберите рейс</option>
          {others.map(trip => <option key={trip.id} value={trip.id}>{tripLabel(trip)}</option>)}
        </NativeSelect>
      ) : <Text size="sm">Сначала создайте ещё один рейс с тем же пунктом назначения.</Text>}
      {target && (
        <Text size="sm" c="dimmed">
          Свободно машиномест — {target.vehicleCapacity - target.vehicleUsed}, грузовых ячеек — {target.cargoCapacity - target.cargoUsed}.
        </Text>
      )}
    </FormModal>
  );
}
