import { useState, type FormEvent, type ReactNode } from 'react';
import { Alert, Button, Group, Modal, Stack, Text } from '@mantine/core';
import { CircleAlert } from 'lucide-react';
import { errorMessage } from '../api';

type Props = {
  title: string;
  description: string;
  submit: string;
  onSubmit: () => Promise<void>;
  onClose: () => void;
  disabled?: boolean;
  destructive?: boolean;
  children?: ReactNode;
};

export function FormModal({ title, description, submit, onSubmit, onClose, disabled, destructive, children }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || disabled) return;

    setSaving(true);
    try {
      await onSubmit();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal opened centered title={<Text span fw={600} size="lg">{title}</Text>}
      onClose={() => { if (!saving) onClose(); }}
      withCloseButton={!saving} closeButtonProps={{ 'aria-label': 'Закрыть' }}>
      <form onSubmit={save} onChange={() => setError('')}>
        <Stack>
          <Text size="sm" c="dimmed">{description}</Text>
          {children && <Stack inert={saving}>{children}</Stack>}
          {error && <Alert color="orange" icon={<CircleAlert size={18} />}>{error}</Alert>}
          <Group justify="flex-end" gap="xs">
            <Button type="button" variant="default" onClick={onClose} disabled={saving}>Отмена</Button>
            <Button type="submit" loading={saving} disabled={disabled} color={destructive ? 'red' : 'blue'}>
              {submit}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
