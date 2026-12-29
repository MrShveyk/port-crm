import { Card, Group, Image, Progress, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { CarFront, Package, Ship } from 'lucide-react';
import { shortId } from '../format';
import type { Trip } from '../types';
import { Actions } from './Actions';

type CapacityProps = { used: number; total: number; cargo?: boolean };

function Capacity({ used, total, cargo }: CapacityProps) {
  const label = cargo ? 'Грузовые ячейки' : 'Машиноместа';
  const color = cargo ? 'teal' : 'blue';
  const Icon = cargo ? Package : CarFront;

  return (
    <Stack gap="xs">
      <Group justify="space-between" gap="xs">
        <Group gap="xs" c={color}>
          <Icon size={19} />
          <Text size="sm" fw={500} c="dark">{label}</Text>
        </Group>
        <Text size="sm" fw={600}>{used} / {total}</Text>
      </Group>
      <Progress aria-label={label} value={total ? used / total * 100 : 0} color={color} />
    </Stack>
  );
}

type Props = { trip: Trip; edit: () => void; remove: () => void };

export function TripSummary({ trip, edit, remove }: Props) {
  return (
    <Card withBorder radius="lg" padding="lg">
      <Card.Section bg="blue.0" p="lg" pos="relative" mih={144}>
        <Image src="/ferry.svg" alt="нейрослоп свг паром" pos="absolute" bottom={0} right={0} w="50%" maw={410} visibleFrom="sm" />
        <Group justify="space-between" align="start" wrap="nowrap" pos="relative">
          <Stack gap={6} maw={{ base: '80%', sm: '52%' }}>
            <Text size="xs" c="dimmed" title={trip.id}>Рейс № {shortId(trip.id)}</Text>
            <Title order={2} textWrap="wrap">{trip.destinationName}</Title>
            <Group gap="xs" c="gray.7" fz="sm"><Ship size={16} />Паром «{trip.shipName}»</Group>
          </Stack>
          <Actions label="Действия с рейсом" edit={edit} remove={remove} />
        </Group>
      </Card.Section>
      <SimpleGrid cols={{ base: 1, sm: 2 }} mt="lg" spacing="xl">
        <Capacity used={trip.vehicleUsed} total={trip.vehicleCapacity} />
        <Capacity cargo used={trip.cargoUsed} total={trip.cargoCapacity} />
      </SimpleGrid>
    </Card>
  );
}
