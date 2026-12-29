import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import {
  ActionIcon, Affix, Alert, Badge, Box, Button, Container, Divider, Grid, Group,
  Notification, Paper, Skeleton, Stack, Text, ThemeIcon, Title,
} from '@mantine/core';
import { useTimeout } from '@mantine/hooks';
import { Check, CircleAlert, Plus, RefreshCw, UserRound } from 'lucide-react';
import { api, errorMessage } from './api';
import { tripLabel } from './format';
import type { Destination, Passenger, Ship, Trip } from './types';
import { FormModal } from './components/FormModal';
import { PassengerList } from './components/PassengerList';
import { TripForm } from './components/TripForm';
import { TripList } from './components/TripList';
import { TripSummary } from './components/TripSummary';

type Store = { trips: Trip[]; ships: Ship[]; destinations: Destination[] };

export function App() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [store, setStore] = useState<Store>();
  const [manifest, setManifest] = useState<{ trip: Trip; passengers: Passenger[] }>();
  const [dialog, setDialog] = useState<'create' | 'edit' | 'delete'>();
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<string>();
  const noticeTimer = useTimeout(() => setNotice(undefined), 4000);
  const [loading, setLoading] = useState(true);
  const trip = store?.trips.find(item => item.id === tripId);

  async function reload() {
    setLoading(true);
    setError('');
    try {
      const [trips, ships, destinations] = await Promise.all([api.trips(), api.ships(), api.destinations()]);
      setStore({ trips, ships, destinations });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void reload(); }, []);

  useEffect(() => { setDialog(undefined); }, [tripId]);

  useEffect(() => {
    if (!trip) return;

    let active = true;

    setError('');

    api.passengers(trip.id)
      .then(passengers => { if (active) setManifest({ trip, passengers }); })
      .catch(err => { if (active) setError(errorMessage(err)); });

    return () => { active = false; };
  }, [trip]);

  function close() {
    setDialog(undefined);
  }

  function passengerSaved(message?: string) {
    noticeTimer.clear();
    setNotice(message);
    if (message) noticeTimer.start();
    void reload();
  }

  function selectSavedTrip(saved: Trip) {
    setSearch('');
    void reload();
    if (saved.id !== tripId) navigate(`/trips/${saved.id}`);
  }

  async function removeTrip(id: string) {
    await api.deleteTrip(id);
    setSearch('');
    void reload();
  }

  if (store && !loading && !error && !trip) {
    const first = store.trips[0];
    if (first) return <Navigate to={`/trips/${first.id}`} replace />;
    if (tripId) return <Navigate to="/trips" replace />;
  }

  return (
    <Box bg="gray.0" mih="100vh">
      <Box component="header" bg="white">
        <Container size="xl">
          <Group justify="space-between" h={64}>
            <Group gap="xs">
              <img src="/kuber.svg" alt="" width={34} />
              <Text fw={700} size="xl">Порт</Text>
            </Group>
            <Group gap="xs" fz="sm" c="gray.7">
              <ThemeIcon color="gray" variant="light" radius="xl"><UserRound size={16} /></ThemeIcon>
              Администратор
            </Group>
          </Group>
        </Container>
        <Divider />
      </Box>

      <Container component="main" size="xl" py="xl">
        <Group justify="space-between" gap="xs" mb="lg">
          <Group gap="xs">
            <Title order={1} size="h2">Рейсы</Title>
            {store && <Badge color="gray" variant="light" size="lg">{store.trips.length}</Badge>}
          </Group>
          <Group gap="xs">
            <ActionIcon loading={loading} size={36} variant="default" onClick={reload} aria-label="Обновить">
              <RefreshCw size={16} />
            </ActionIcon>
            <Button disabled={!store || loading} leftSection={<Plus size={16} />} onClick={() => setDialog('create')}>
              Новый рейс
            </Button>
          </Group>
        </Group>

        {error ? (
          <Alert color="red" icon={<CircleAlert size={18} />}>
            <Group justify="space-between">
              {error}
              <Button variant="default" onClick={reload}>Повторить</Button>
            </Group>
          </Alert>
        ) : store && trip ? (
          <Grid gutter="lg">
            <Grid.Col span={{ base: 12, md: 4, lg: 3 }}>
              <TripList trips={store.trips} selectedId={trip.id} search={search} onSearch={setSearch} />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 8, lg: 9 }}>
              <Stack gap="lg" inert={loading}>
                <TripSummary trip={trip} edit={() => setDialog('edit')} remove={() => setDialog('delete')} />
                {manifest?.trip === trip ? (
                  <PassengerList trip={trip} trips={store.trips} passengers={manifest.passengers} onSaved={passengerSaved} />
                ) : <Skeleton height={180} aria-label="Загрузка состава рейса" />}
              </Stack>
            </Grid.Col>
          </Grid>
        ) : loading ? (
          <Skeleton height={240} aria-label="Загрузка рейсов" />
        ) : (
          <Paper withBorder p="xl" ta="center">
            <Title order={3}>Рейсов пока нет</Title>
            <Text c="dimmed">Нажмите «Новый рейс», чтобы выбрать паром и пункт назначения.</Text>
          </Paper>
        )}
      </Container>

      {notice && (
        <Affix position={{ bottom: 16, right: 16 }} maw="calc(100vw - 32px)">
          <Notification color="green" icon={<Check size={18} />} role="status" withBorder maw={390}
            onClose={() => setNotice(undefined)} closeButtonProps={{ 'aria-label': 'Закрыть уведомление' }}>
            {notice}
          </Notification>
        </Affix>
      )}

      {store && (dialog === 'create' || dialog === 'edit') && (
        <TripForm
          trip={dialog === 'edit' ? trip : undefined}
          ships={store.ships}
          destinations={store.destinations}
          onDestination={item => setStore({ ...store, destinations: [...store.destinations, item] })}
          onSaved={selectSavedTrip}
          onClose={close}
        />
      )}
      {dialog === 'delete' && trip && (
        <FormModal title="Удалить рейс?" destructive submit="Удалить" onClose={close}
          description={tripLabel(trip) + '. Все грузы и автомобили этого рейса тоже будут удалены.'}
          onSubmit={() => removeTrip(trip.id)} />
      )}
    </Box>
  );
}
