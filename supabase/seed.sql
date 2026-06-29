-- ============================================================
--  SEED — datos iniciales de catálogo para RCM.
--  Corré esto DESPUÉS de schema.sql. Son productos de ejemplo
--  con stock real editable desde el admin. Cambialos por los tuyos.
-- ============================================================

-- Marcas
insert into marcas (nombre, slug) values
  ('Apple', 'apple'),
  ('Samsung', 'samsung'),
  ('Xiaomi', 'xiaomi'),
  ('Motorola', 'motorola'),
  ('RCM', 'rcm')
on conflict (slug) do nothing;

-- Productos (precio en ARS, stock real)
insert into productos (marca_id, nombre, slug, descripcion, categoria, precio, stock, destacado, plan_canje, financiado)
values
  ((select id from marcas where slug='apple'),    'iPhone 15 Pro Max 256GB', 'iphone-15-pro-max-256gb', 'Titanio. Chip A17 Pro. Cámara 48MP. Sellado con garantía.', 'celular', 1850000, 2, true,  true,  true),
  ((select id from marcas where slug='samsung'),  'Samsung Galaxy S24 256GB', 'samsung-galaxy-s24-256gb', 'Galaxy AI. Dynamic AMOLED 2X. Snapdragon 8 Gen 3.',        'celular', 1290000, 6, true,  true,  true),
  ((select id from marcas where slug='xiaomi'),   'Xiaomi Redmi Note 13 128GB', 'xiaomi-redmi-note-13-128gb', 'Cámara 108MP. Carga rápida 67W. AMOLED 120Hz.',         'celular',  540000, 1, true,  false, true),
  ((select id from marcas where slug='apple'),    'iPhone 13 128GB', 'iphone-13-128gb', 'Chip A15 Bionic. Cámara dual. Batería para todo el día.',       'celular',  890000, 4, false, true,  true),
  ((select id from marcas where slug='motorola'), 'Motorola Edge 50 256GB', 'motorola-edge-50-256gb', 'Pantalla pOLED 144Hz. Cámara 50MP con OIS.',              'celular',  720000, 8, false, false, true),
  ((select id from marcas where slug='samsung'),  'Samsung Galaxy A55 128GB', 'samsung-galaxy-a55-128gb', 'Cuerpo de metal. Cámara 50MP. 5G.',                     'celular',  610000, 2, false, true,  true),
  ((select id from marcas where slug='apple'),    'Cargador USB-C 20W', 'cargador-usb-c-20w', 'Carga rápida original.',                                       'accesorio', 28000, 25, false, false, false),
  ((select id from marcas where slug='rcm'),      'Cambio de pantalla (Service)', 'service-cambio-pantalla', 'Servicio técnico con repuestos de calidad y garantía.', 'servicio',  95000, 99, false, false, false)
on conflict (slug) do nothing;
