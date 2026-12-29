# Ficha Extra: tienda con Angular, FastAPI y PostgreSQL

Actividades 1 y 2 de Angular. Tienda de videojuegos con 25 productos ficticios en cinco categorías: consolas, juegos en disco, arcade, figuras y accesorios.

Angular pide los datos a una API de FastAPI, y la API los guarda en PostgreSQL.

## Cómo ejecutarla

### 1. Base de datos

Crea la base `ficha_extra` en PostgreSQL y ejecuta [`api/base.sql`](api/base.sql) en ella. El usuario `api_tienda` debe existir.

### 2. API

Copia `api/.env.example` como `api/.env`, escribe ahí tu contraseña y ejecuta:

```bash
cd api
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

La documentación queda en `http://localhost:8000/docs`.

### 3. Angular

En otra terminal:

```bash
npm install
npm start
```

Luego abre `http://localhost:4200`.

## Partes de la Actividad 2

- `src/app/servicios/productos.ts`: servicio con `HttpClient` para `GET`, `POST` y `DELETE`, y mensajes de error.
- `src/app/lista-productos`: carga la lista desde la API y la actualiza después de cada operación.
- `src/app/formulario-producto`: formulario que registra un producto.
- `src/app/detalle-producto`: datos completos del producto y botón para eliminarlo.
- `api/main.py`: API con validación y `CORSMiddleware` para `http://localhost:4200`.

## Extras

- `src/app/servicios/carrito.ts` y `src/app/carrito`: carrito guardado en el navegador y pedido por WhatsApp. El número está en `src/app/configuracion.ts`.
- `boton-musica`: melodía original de 8 bits creada con Web Audio.
- `portada-tienda`: persiana de entrada que se abre con luz.

## Créditos

Tipografías Dela Gothic One y Onest, con licencia SIL Open Font License (ver `public/fuentes`).
