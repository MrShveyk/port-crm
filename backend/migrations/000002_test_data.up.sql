BEGIN;

INSERT INTO destinations (name) VALUES
    ('Балтийск'),
    ('Усть-Луга'),
    ('Санкт-Петербург');

INSERT INTO ships (name, vehicle_capacity, cargo_capacity) VALUES
    ('Нева', 6, 4),
    ('Ладога', 12, 8),
    ('Балтика', 20, 12);

INSERT INTO trips (id, destination_id, ship_id) VALUES
    ('00000000-0000-0000-0000-000000000001',
     (SELECT id FROM destinations WHERE name = 'Балтийск'),
     (SELECT id FROM ships WHERE name = 'Нева')),
    ('00000000-0000-0000-0000-000000000002',
     (SELECT id FROM destinations WHERE name = 'Балтийск'),
     (SELECT id FROM ships WHERE name = 'Ладога')),
    ('00000000-0000-0000-0000-000000000003',
     (SELECT id FROM destinations WHERE name = 'Усть-Луга'),
     (SELECT id FROM ships WHERE name = 'Балтика')),
    ('00000000-0000-0000-0000-000000000004',
     (SELECT id FROM destinations WHERE name = 'Санкт-Петербург'),
     (SELECT id FROM ships WHERE name = 'Нева'));

INSERT INTO passengers (trip_id, name, kind, vehicle_type) VALUES
    ('00000000-0000-4000-8000-000000000001', 'Lada Vesta', 'vehicle', 'car'),
    ('00000000-0000-4000-8000-000000000001', 'ГАЗель', 'vehicle', 'truck'),
    ('00000000-0000-4000-8000-000000000001', 'КамАЗ с прицепом', 'vehicle', 'tractor'),
    ('00000000-0000-4000-8000-000000000001', 'Запчасти', 'cargo', NULL),
    ('00000000-0000-4000-8000-000000000001', 'Мебель', 'cargo', NULL),
    ('00000000-0000-4000-8000-000000000001', 'Инструменты', 'cargo', NULL),
    ('00000000-0000-4000-8000-000000000001', 'Бытовая техника', 'cargo', NULL),
    ('00000000-0000-4000-8000-000000000002', 'Kia Rio', 'vehicle', 'car'),
    ('00000000-0000-4000-8000-000000000002', 'Посуда', 'cargo', NULL),
    ('00000000-0000-4000-8000-000000000003', 'Стройматериалы', 'cargo', NULL);

COMMIT;
