export type Categoria = 'Consolas' | 'Juegos en disco' | 'Arcade' | 'Figuras' | 'Accesorios';

export const CATEGORIAS: Categoria[] = [
  'Consolas',
  'Juegos en disco',
  'Arcade',
  'Figuras',
  'Accesorios',
];

// Lo que se envía con POST /productos.
export interface ProductoNuevo {
  nombre: string;
  precio: number;
  stock: number;
  categoria: Categoria;
  marca: string | null;
  descripcion: string | null;
}

// Mismos campos que la tabla productos, tal como los devuelve la API.
export interface Producto extends ProductoNuevo {
  id_producto: number;
  incluye: string | null;
  garantia_meses: number;
  imagen: string;
}

// Espacio que ocupa cada imagen en la repisa. Es solo visual y no está en la tabla.
export type Forma = 'normal' | 'ancha' | 'alta';

const ANCHAS = ['consola', 'casete', 'orbita', 'gol', 'selva', 'pinball', 'nave', 'control', 'teclado'];
const ALTAS = ['torre', 'arcade', 'garra', 'mecha', 'astronauta', 'audifonos'];

export function formaDe(imagen: string): Forma {
  if (ANCHAS.includes(imagen)) return 'ancha';
  return ALTAS.includes(imagen) ? 'alta' : 'normal';
}
