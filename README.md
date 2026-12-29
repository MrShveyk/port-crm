# ТРВП

Панель администратора порта для распределения автомобилей и грузов по рейсам. [Условия задания](TASK.md).

## Запуск

### Node

Нужны Node.js 22+ с npm и запущенный PostgreSQL 17. Все команды из корня репозитория.

При первом запуске требуется создать пользователя и базу данных с именем `port`.

Один раз применить миграции к пустой базе. Первый файл создаёт таблицы, второй добавляет тестовые данные.

```sh
psql -h 127.0.0.1 -U port -d port -v ON_ERROR_STOP=1 \
  -f backend/migrations/000001_schema.up.sql \
  -f backend/migrations/000002_test_data.up.sql
```

Запуск backend и frontend в двух отдельных терминалах. Установка зависимостей через `npm ci`.

```sh
# Терминал 1
cd backend
npm ci
npm run dev
```

```sh
# Терминал 2
cd frontend
npm ci
npm run dev
```

- [Панель управления рейсами](http://localhost:5173/)
- [Swagger UI](http://localhost:3000/docs/)

Vite перенаправляет запросы `/api` на backend. Для `Ctrl+C` в каждом терминале.

### Docker
Нужен Docker с Docker Compose. Из корня репозитория выполни одну команду.

```sh
docker compose up -d            # поднять
docker compose ps -a            # проверить
docker compose logs -f --tail=100  # логи
```

Compose запускает приложение в фоне и ждёт готовности сервисов. Файл `.env` необязателен. Node.js и PostgreSQL.

- [Панель управления рейсами](http://localhost:8080/)
- [Swagger UI (backend autogen docs)](http://localhost:8080/docs/)

При первом запуске в пустую базу загружаются тестовые данные.

Для остановки и удаления контейнеров `docker compose down`. Данные останутся в томе, для удаления `docker volume rm <volume_name>`

Внутри сети Compose сервер подключается к `db:5432`, а Nginx к `backend:3000`. Изменение внешних портов не требует правок в коде.
