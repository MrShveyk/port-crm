# ТРВП

## Порт. CRM-панель. Вариант ТРВП-005

## Запуск

Общий [compose.yaml](compose.yaml) лежит в корне проекта. Для запуска всего проекта требуется одна команда:

```sh
docker compose up -d    # поднять
docker compose ps -a    # проверить
```

Docker запускает PostgreSQL (`db`) и применяет миграции из `backend/migrations` (`migrate`). После успешного запуска у `db` будет статус `healthy`, а у `migrate` — `Exited (0)`.

Для остановки `docker compose down`. Данные сохранятся в volume `pgdata`, сами же контейнеры будут удалены.