import { useState } from 'react';
import { Button, NativeSelect, Stack, TextInput } from '@mantine/core';
import { Plus } from 'lucide-react';
import { api } from '../api';
import type { Destination, Ship, Trip } from '../types';
import { FormModal } from './FormModal';

type Props = {
  trip?: Trip;
  destinations: Destination[];
  ships: Ship[];
  onDestination: (destination: Destination) => void;
  onSaved: (trip: Trip) => void;
  onClose: () => void;
};

export function TripForm({ trip, destinations, ships, onDestination, onSaved, onClose }: Props) {
  const [destinationId, setDestinationId] = useState(trip?.destinationId ?? 0);
  const [shipId, setShipId] = useState(trip?.shipId ?? 0);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');

  async function addDestination() {
    const destination = await api.addDestination(name.trim());
    onDestination(destination);
    setDestinationId(destination.id);
    setName('');
  }

  async function save() {
    const input = { destinationId, shipId };
    const result = trip ? await api.updateTrip(trip.id, input) : await api.createTrip(input);
    onSaved(result);
  }

  if (adding) {
    return (
      <FormModal key="destination" title="Новый пункт назначения" submit="Добавить"
        description="После добавления он будет выбран для рейса."
        onSubmit={addDestination} onClose={() => setAdding(false)} disabled={!name.trim()}>
        <TextInput label="Название" value={name} onChange={event => setName(event.currentTarget.value)} />
      </FormModal>
    );
  }

  return (
    <FormModal key="trip" title={trip ? 'Редактирование рейса' : 'Новый рейс'}
      description={trip ? 'ID рейса — ' + trip.id : 'Выберите пункт назначения и паром.'}
      submit={trip ? 'Сохранить' : 'Создать рейс'} onSubmit={save} onClose={onClose}
      disabled={!destinationId || !shipId}>
      <Stack gap={4}>
        <NativeSelect label="Пункт назначения" value={destinationId}
          onChange={event => setDestinationId(Number(event.currentTarget.value))}>
          <option value={0} disabled>Выберите пункт назначения</option>
          {destinations.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </NativeSelect>
        <Button type="button" variant="subtle" size="compact-sm" w="fit-content"
          leftSection={<Plus size={15} />} onClick={() => setAdding(true)}>
          Добавить пункт назначения
        </Button>
      </Stack>
      <NativeSelect label="Паром" value={shipId} onChange={event => setShipId(Number(event.currentTarget.value))}>
        <option value={0} disabled>Выберите паром</option>
        {ships.map(ship => (
          <option key={ship.id} value={ship.id}>
            {ship.name} - машиномест {ship.vehicleCapacity} - ячеек {ship.cargoCapacity}
          </option>
        ))}
      </NativeSelect>
    </FormModal>
  );
}
