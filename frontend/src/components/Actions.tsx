import { ActionIcon, Menu } from '@mantine/core';
import { ArrowRightLeft, Ellipsis, Pencil, Trash2 } from 'lucide-react';

type Props = {
  label: string;
  edit: () => void;
  remove: () => void;
  move?: () => void;
};

export function Actions({ label, edit, remove, move }: Props) {
  return (
    <Menu position="bottom-end" shadow="md" width={185}>
      <Menu.Target>
        <ActionIcon aria-label={label} variant={move ? 'subtle' : 'default'} color="gray" size="lg">
          <Ellipsis size={20} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<Pencil size={16} />} onClick={edit}>Редактировать</Menu.Item>
        {move && (
          <Menu.Item leftSection={<ArrowRightLeft size={16} />} onClick={move}>Перенести</Menu.Item>
        )}
        <Menu.Divider />
        <Menu.Item color="red" leftSection={<Trash2 size={16} />} onClick={remove}>Удалить</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
