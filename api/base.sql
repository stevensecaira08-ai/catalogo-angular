-- =====================================================================
-- Actividad 2 de Angular: base de datos del catálogo Ficha Extra
-- Estudiante: Steven Secaira | Curso: CDIA1-005 | Materia: Base de Datos
-- =====================================================================
-- Antes: crear la base con el nombre  ficha_extra
-- Luego: ejecutar este archivo completo en el Query Tool de ficha_extra.
-- La API entra con el usuario api_tienda, creado en la actividad de FastAPI.

-- Seguro: se detiene si estamos conectados a otra base.
DO $$
BEGIN
    IF current_database() <> 'ficha_extra' THEN
        RAISE EXCEPTION 'Estas en la base %, abre el Query Tool de ficha_extra', current_database();
    END IF;
END $$;

CREATE TABLE productos (
    id_producto    INTEGER GENERATED ALWAYS AS IDENTITY,
    nombre         VARCHAR(100)  NOT NULL,
    precio         NUMERIC(10,2) NOT NULL,
    stock          INTEGER       NOT NULL DEFAULT 0,
    categoria      VARCHAR(30)   NOT NULL,
    marca          VARCHAR(60),                          -- opcional
    descripcion    VARCHAR(400),                         -- opcional
    incluye        VARCHAR(200),                         -- opcional
    garantia_meses INTEGER       NOT NULL DEFAULT 0,
    imagen         VARCHAR(40)   NOT NULL DEFAULT 'caja', -- archivo de public/productos
    CONSTRAINT pk_productos           PRIMARY KEY (id_producto),
    CONSTRAINT ck_productos_precio    CHECK (precio > 0),
    CONSTRAINT ck_productos_stock     CHECK (stock >= 0),
    CONSTRAINT ck_productos_garantia  CHECK (garantia_meses >= 0),
    CONSTRAINT ck_productos_categoria CHECK (categoria IN
        ('Consolas', 'Juegos en disco', 'Arcade', 'Figuras', 'Accesorios'))
);

-- 25 productos ficticios: 5 por categoría.
INSERT INTO productos
    (nombre, precio, stock, categoria, marca, garantia_meses, imagen, descripcion, incluye)
VALUES
    ('Consola Nébula', 499.99, 5, 'Consolas', 'Nébula', 12, 'consola',
     'Consola de sala con lector de discos y rejilla de ventilación superior.',
     'Consola, un control, cable HDMI y cable de poder'),
    ('Turbo Drift', 59.99, 8, 'Juegos en disco', 'Pista Nueve', 0, 'turbo',
     'Carreras de derrape en ciudad, con pantalla dividida para dos jugadores.',
     'Disco y estuche'),
    ('Mini arcade', 129.00, 1, 'Arcade', 'Ficha Extra', 6, 'arcade',
     'Máquina de mesa con palanca, seis botones y juegos de naves ya instalados.',
     'Máquina, cable USB y diez fichas'),
    ('Robot Centinela', 74.50, 2, 'Figuras', 'Taller Órbita', 0, 'mecha',
     'Figura articulada de 24 cm. Mueve brazos, cintura y antena.',
     'Figura y base'),
    ('Portátil Brinco', 189.90, 3, 'Consolas', 'Brinco', 12, 'portatil',
     'Consola de mano con pantalla ancha y ocho horas de batería.',
     'Consola, base de carga y cable USB-C'),
    ('Reino Perdido', 49.99, 0, 'Juegos en disco', 'Torre Azul', 0, 'reino',
     'Aventura de exploración en un castillo que cambia cada noche.',
     'Disco, estuche y mapa'),
    ('Control Trébol', 64.99, 6, 'Accesorios', 'Trébol', 6, 'control',
     'Control inalámbrico con vibración y agarre de goma.',
     'Control y cable USB-C'),
    ('Dragón Brasa', 34.90, 4, 'Figuras', 'Taller Órbita', 0, 'dragon',
     'Figura de 12 cm con alas desplegadas, pintada a mano.',
     'Figura'),
    ('Torre Boreal', 549.00, 4, 'Consolas', 'Boreal', 12, 'torre',
     'Consola vertical y silenciosa, con lector lateral y 1 TB de espacio.',
     'Consola, un control, base y cable HDMI'),
    ('Cometa 84', 149.50, 7, 'Consolas', 'Cometa', 6, 'casete',
     'Consola de cartuchos de estilo clásico, con salida para televisores actuales.',
     'Consola, dos controles y el cartucho Cometa 84'),
    ('Dúo Plegable', 159.00, 5, 'Consolas', 'Brinco', 12, 'duo',
     'Portátil de dos pantallas que se cierra para proteger el juego.',
     'Consola, lápiz táctil y cargador'),
    ('Órbita Cero', 54.99, 9, 'Juegos en disco', 'Torre Azul', 0, 'orbita',
     'Pilota un cohete entre planetas con anillos y combustible limitado.',
     'Disco y estuche'),
    ('Gol de Barrio', 44.90, 12, 'Juegos en disco', 'Pista Nueve', 0, 'gol',
     'Fútbol de cancha pequeña, cinco contra cinco y sin árbitro.',
     'Disco y estuche'),
    ('Selva Salvaje', 39.99, 6, 'Juegos en disco', 'Hoja Verde', 0, 'selva',
     'Aventura de sigilo en la selva, donde algo te observa entre las hojas.',
     'Disco, estuche y lámina'),
    ('Garra Golosa', 219.00, 2, 'Arcade', 'Ficha Extra', 6, 'garra',
     'Máquina de garra para la casa, con palanca y luces en el techo.',
     'Máquina, 40 bolas y diez fichas'),
    ('Pinball Cometa', 389.00, 1, 'Arcade', 'Cometa', 12, 'pinball',
     'Mesa de pinball con tres rebotadores, dos paletas y marcador iluminado.',
     'Mesa, patas y dos bolas de acero'),
    ('Tablero Palanca', 89.90, 5, 'Arcade', 'Trébol', 6, 'stick',
     'Control de estilo arcade con palanca y seis botones para juegos de pelea.',
     'Tablero y cable USB'),
    ('Fichas doradas', 12.50, 30, 'Arcade', 'Ficha Extra', 0, 'fichas',
     'Fichas metálicas de colección que funcionan en el Mini arcade y la Garra Golosa.',
     'Bolsa con 20 fichas'),
    ('Fantasma Jugón', 27.90, 8, 'Figuras', 'Taller Órbita', 0, 'fantasma',
     'Fantasma de 10 cm que no suelta su control azul.',
     'Figura y base'),
    ('Astronauta Lía', 58.00, 3, 'Figuras', 'Boreal', 0, 'astronauta',
     'Exploradora de 20 cm con visera brillante y bandera propia.',
     'Figura, bandera y base lunar'),
    ('Nave Saeta', 82.00, 4, 'Figuras', 'Taller Órbita', 0, 'nave',
     'Nave a escala de 28 cm con soporte inclinado para exhibirla en vuelo.',
     'Nave y soporte metálico'),
    ('Audífonos Eco', 79.90, 7, 'Accesorios', 'Trébol', 12, 'audifonos',
     'Audífonos cerrados con micrófono flexible y diadema acolchada.',
     'Audífonos, soporte y cable'),
    ('Mouse Colibrí', 29.90, 10, 'Accesorios', 'Trébol', 6, 'mouse',
     'Mouse ligero para las dos manos, con cuatro botones laterales.',
     'Mouse y alfombrilla azul'),
    ('Teclado Bloque', 94.50, 5, 'Accesorios', 'Trébol', 12, 'teclado',
     'Teclado mecánico compacto con teclas de colores intercambiables.',
     'Teclado, cable y extractor de teclas'),
    ('Volante Piloto', 169.00, 2, 'Accesorios', 'Pista Nueve', 12, 'volante',
     'Volante con paletas de cambio y resistencia, ideal para Turbo Drift.',
     'Volante, base y pedales');

-- La API solo puede leer y modificar esta tabla.
GRANT SELECT, INSERT, UPDATE, DELETE ON productos TO api_tienda;

-- Resultado esperado: 5 filas con 5 productos cada una.
SELECT categoria, COUNT(*) AS productos, SUM(stock) AS unidades
FROM productos
GROUP BY categoria
ORDER BY categoria;
