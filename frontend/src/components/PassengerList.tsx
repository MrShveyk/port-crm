import { useState } from 'react';
import { Box, Button, Card, Group, Table, Tabs, Text, ThemeIcon, Title } from '@mantine/core';
import { CarFront, Container, Package, Plus, Truck } from 'lucide-react';
import { api } from '../api';
import { occupancy, vehicles } from '../format';
import type { Passenger, Trip } from '../types';
import { Actions } from './Actions';
import { FormModal } from './FormModal';
import { MovePassengerForm } from './MovePassengerForm';
import { PassengerForm } from './PassengerForm';

const icons = { car: CarFront, truck: Truck, tractor: Container };

type Dialog =
  | { type: 'edit'; passenger?: Passenger }
  | { type: 'move' | 'delete'; passenger: Passenger };

type RowProps = { item: Passenger; open: (dialog: Dialog) => void };

function PassengerRow({ item, open }: RowProps) {
  const Icon = item.vehicleType ? icons[item.vehicleType] : Package;
  const type = item.vehicleType ? vehicles[item.vehicleType].label : 'Груз';
  const places = occupancy(item);
  const unit = item.kind === 'cargo' ? 'ячейку' : places === 1 ? 'место' : 'места';

  return (
    <Table.Tr>
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          <ThemeIcon variant="light" color={item.vehicleType ? 'blue' : 'teal'} visibleFrom="xs">
            <Icon size={18} />
          </ThemeIcon>
          <Box miw={0}>
            <Text size="sm" fw={500} title={item.id}>{item.name}</Text>
            <Text size="xs" c="dimmed" hiddenFrom="sm">{type}</Text>
          </Box>
        </Group>
      </Table.Td>
      <Table.Td visibleFrom="sm">{type}</Table.Td>
      <Table.Td>{places} {unit}</Table.Td>
      <Table.Td ta="right">
        <Actions
          label={`Действия с записью «${item.name}»`}
          edit={() => open({ type: 'edit', passenger: item })}
          move={() => open({ type: 'move', passenger: item })}
          remove={() => open({ type: 'delete', passenger: item })}
        />
      </Table.Td>
    </Table.Tr>
  );
}

type Props = {
  trip: Trip;
  trips: Trip[];
  passengers: Passenger[];
  onSaved: (message?: string) => void;
};

export function PassengerList({ trip, trips, passengers, onSaved }: Props) {
  const [dialog, setDialog] = useState<Dialog>();
  const [filter, setFilter] = useState('all');
  const visible = passengers.filter(item => filter === 'all' || item.kind === filter);
  const carCount = passengers.filter(item => item.kind === 'vehicle').length;

  function close() {
    setDialog(undefined);
  }

  async function remove(passenger: Passenger) {
    await api.deletePassenger(passenger.id);
    onSaved();
  }

  return (
    <Card withBorder radius="lg" p={{ base: "sm", sm: "lg" }}>
      <Group justify="space-between" gap="xs" mb="sm">
        <Title order={3} size="h4">Состав рейса</Title>
        <Button size="xs" leftSection={<Plus size={16} />} onClick={() => setDialog({ type: 'edit' })}>
          Добавить
        </Button>
      </Group>

      <Tabs value={filter} onChange={value => setFilter(value ?? 'all')}>
        <Tabs.List>
          <Tabs.Tab value="all" px="xs">Все {passengers.length}</Tabs.Tab>
          <Tabs.Tab value="vehicle" px="xs">Автомобили {carCount}</Tabs.Tab>
          <Tabs.Tab value="cargo" px="xs">Грузы {passengers.length - carCount}</Tabs.Tab>
        </Tabs.List>
      </Tabs>

      {visible.length ? (
        <Table.ScrollContainer minWidth={260}>
          <Table verticalSpacing="sm" highlightOnHover>
            <Table.Thead bg="gray.0" c="dimmed" fz="xs">
              <Table.Tr>
                <Table.Th>Наименование</Table.Th>
                <Table.Th visibleFrom="sm">Тип</Table.Th>
                <Table.Th>Занимает</Table.Th>
                <Table.Th aria-label="Действия" />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {visible.map(item => <PassengerRow key={item.id} item={item} open={setDialog} />)}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      ) : (
        <Text ta="center" c="dimmed" py="xl" size="sm">
          {passengers.length ? 'Нет записей выбранного типа.' : 'На рейсе пока нет грузов и автомобилей.'}
        </Text>
      )}

      {dialog?.type === 'edit' && (
        <PassengerForm trip={trip} passenger={dialog.passenger} onSaved={onSaved} onClose={close} />
      )}
      {dialog?.type === 'move' && (
        <MovePassengerForm trips={trips} passenger={dialog.passenger} onSaved={onSaved} onClose={close} />
      )}
      {dialog?.type === 'delete' && (
        <FormModal title="Удалить запись?" destructive submit="Удалить" onClose={close}
          description={`Запись «${dialog.passenger.name}» будет удалена из списка рейса.`}
          onSubmit={() => remove(dialog.passenger)} />
      )}
    </Card>
  );
}
