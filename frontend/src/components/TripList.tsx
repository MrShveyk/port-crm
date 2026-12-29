import { Group, Paper, ScrollArea, Stack, Text, TextInput, UnstyledButton } from '@mantine/core';
import { CarFront, Package, Search, Ship } from 'lucide-react';
import { Link } from 'react-router';
import { shortId } from '../format';
import type { Trip } from '../types';

type Props = {
  trips: Trip[];
  selectedId: string;
  search: string;
  onSearch: (query: string) => void;
};

export function TripList({ trips, selectedId, search, onSearch }: Props) {
  const query = search.trim().toLowerCase();
  const visible = trips.filter(trip =>
    [trip.destinationName, trip.shipName, trip.id].some(value => value.toLowerCase().includes(query))
  );

  return (
    <Stack gap="sm">
      <TextInput
        type="search"
        placeholder="Поиск рейса"
        aria-label="Поиск по порту, парому или ID"
        leftSection={<Search size={16} />}
        value={search}
        onChange={event => onSearch(event.currentTarget.value)}
      />
      <ScrollArea.Autosize mah={{ base: 215, md: '70vh' }} type="auto" scrollbars="y">
        <Stack component="nav" aria-label="Список рейсов" gap="xs" p={2}>
          {visible.map(trip => {
            const selected = selectedId === trip.id;
            return (
              <UnstyledButton key={trip.id} component={Link} to={`/trips/${trip.id}`}
                aria-current={selected ? 'page' : undefined}>
                <Paper withBorder p="md" radius="lg" bg={selected ? 'blue.0' : 'white'}
                  bd={selected ? '1px solid blue.6' : undefined}>
                  <Group justify="space-between" gap="xs" wrap="nowrap">
                    <Text fw={600} c={selected ? 'blue.8' : 'dark'} truncate>{trip.destinationName}</Text>
                    <Text ff="monospace" size="xs" c="dimmed" title={trip.id} span>№{shortId(trip.id)}</Text>
                  </Group>
                  <Group mt="xs" gap="sm" c="gray.7" fz="sm">
                    <Group gap={5} mr="auto"><Ship size={16} />{trip.shipName}</Group>
                    <Group gap={5} title="Машиноместа"><CarFront size={16} />{`${trip.vehicleUsed ?? 0}/${trip.vehicleCapacity}`}</Group>
                    <Group gap={5} title="Грузовые ячейки"><Package size={16} />{`${trip.cargoUsed ?? 0}/${trip.cargoCapacity}`}</Group>
                  </Group>
                </Paper>
              </UnstyledButton>
            );
          })}
          {!visible.length && <Text ta="center" c="dimmed" size="sm">Рейсы не найдены</Text>}
        </Stack>
      </ScrollArea.Autosize>
    </Stack>
  );
}
