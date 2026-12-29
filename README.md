# Ficha Extra: catálogo de productos

Actividad 1 de Angular. Catálogo de una tienda de videojuegos con consolas, juegos en disco, arcade, figuras y accesorios. Los productos son ficticios.

## Cómo ejecutarlo

```bash
npm install
npm start
```

Luego abre `http://localhost:4200`.

## Componentes

- `lista-productos` (padre): guarda el arreglo de ocho productos (`id`, `nombre`, `precio`, `stock`), lo recorre con `@for` y descuenta el stock.
- `tarjeta-producto` (hijo): recibe cada producto con `@Input()`, muestra **Agotado** con `@if` cuando el stock es 0 y avisa la compra con `@Output()`.
- `boton-musica`: enciende y apaga una melodía original de 8 bits creada con Web Audio.
- `portada-tienda`: persiana de entrada que se abre con luz.

## Créditos

Tipografías Dela Gothic One y Onest, con licencia SIL Open Font License (ver `public/fuentes`).
