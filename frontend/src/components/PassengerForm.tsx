import { useState } from 'react';
import { NativeSelect, TextInput } from '@mantine/core';
import { api } from '../api';
import { passengerNotice, tripLabel, vehicles } from '../format';
import type { Passenger, Trip, VehicleType } from '../types';
import { FormModal } from './FormModal';

type Props = {
  trip: Trip;
  passenger?: Passenger;
  onSaved: (message?: string) => void;
  onClose: () => void;
};

export function PassengerForm({ trip, passenger, onSaved, onClose }: Props) {
  const [name, setName] = useState(passenger?.name ?? '');
  const [kind, setKind] = useState(passenger?.kind ?? 'cargo');
  const [vehicleType, setVehicleType] = useState<VehicleType>(passenger?.vehicleType ?? 'car');

  async function save() {
    const input = { name: name.trim(), kind, vehicleType: kind === 'vehicle' ? vehicleType : null };
    if (passenger) {
      await api.updatePassenger(passenger.id, input);
      onSaved();
      return;
    }

    const added = await api.addPassenger(trip.id, input);
    onSaved(passengerNotice(added, 'добавлен'));
  }

  return (
    <FormModal title={passenger ? 'Изменить запись' : 'Добавить на рейс'}
      description={passenger ? 'ID записи — ' + passenger.id : tripLabel(trip)}
      submit={passenger ? 'Сохранить' : 'Добавить'} onClose={onClose} onSubmit={save} disabled={!name.trim()}>
      <TextInput label="Наименование" value={name} onChange={event => setName(event.currentTarget.value)} />
      <NativeSelect label="Тип" value={kind} onChange={event => setKind(event.currentTarget.value as Passenger['kind'])}>
        <option value="cargo">Груз</option>
        <option value="vehicle">Автомобиль</option>
      </NativeSelect>
      {kind === 'vehicle' && (
        <NativeSelect label="Тип автомобиля" value={vehicleType}
          onChange={event => setVehicleType(event.currentTarget.value as VehicleType)}>
          {Object.entries(vehicles).map(([type, info]) => (
            <option value={type} key={type}>
              {info.label} - {info.places} {info.places === 1 ? 'место' : 'места'}
            </option>
          ))}
        </NativeSelect>
      )}
    </FormModal>
  );
}
