BEGIN;

INSERT INTO destinations (name) VALUES
    ('Академ'),
    ('Отчисление'),
    ('Санкт-Петербург'),
    ('Карибы');

INSERT INTO ships (name, vehicle_capacity, cargo_capacity) VALUES
    ('Блек Шип', 12, 8),
    ('Балтика', 9, 9),
    ('Чёрная Жемчужина', 1, 2);

INSERT INTO trips (id, destination_id, ship_id) VALUES
    ('00000000-0000-0000-0000-000000000001',
     (SELECT id FROM destinations WHERE name = 'Академ'),
     (SELECT id FROM ships WHERE name = 'Блек Шип')),
    ('00000000-0000-0000-0000-000000000002',
     (SELECT id FROM destinations WHERE name = 'Отчисление'),
     (SELECT id FROM ships WHERE name = 'Балтика')),
    ('00000000-0000-0000-0000-000000000003',
     (SELECT id FROM destinations WHERE name = 'Карибы'),
     (SELECT id FROM ships WHERE name = 'Чёрная Жемчужина')),
    ('00000000-0000-0000-0000-000000000004',
     (SELECT id FROM destinations WHERE name = 'Академ'),
     (SELECT id FROM ships WHERE name = 'Чёрная Жемчужина'));

INSERT INTO passengers (trip_id, name, kind, vehicle_type) VALUES
    ('00000000-0000-0000-0000-000000000001', 'Lada Vesta', 'vehicle', 'car'),
    ('00000000-0000-0000-0000-000000000001', 'ГАЗель', 'vehicle', 'truck'),
    ('00000000-0000-0000-0000-000000000001', 'КамАЗ с прицепом', 'vehicle', 'tractor'),
    ('00000000-0000-0000-0000-000000000001', 'Запчасти', 'cargo', NULL),
    ('00000000-0000-0000-0000-000000000001', 'Мебель', 'cargo', NULL),
    ('00000000-0000-0000-0000-000000000001', 'Инструменты', 'cargo', NULL),
    ('00000000-0000-0000-0000-000000000001', 'Бытовая техника', 'cargo', NULL),
    ('00000000-0000-0000-0000-000000000002', 'Kia Rio', 'vehicle', 'car'),
    ('00000000-0000-0000-0000-000000000002', 'Посуда', 'cargo', NULL),
    ('00000000-0000-0000-0000-000000000003', 'Ford Focus', 'vehicle', 'car'),
    ('00000000-0000-0000-0000-000000000003', 'Стройматериалы', 'cargo', NULL),
    ('00000000-0000-0000-0000-000000000003', 'Провизия', 'cargo', NULL);

COMMIT;
