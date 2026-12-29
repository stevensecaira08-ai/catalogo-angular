// Mismos campos que la tabla productos de la base de datos.
export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export type Categoria = 'Consolas' | 'Juegos en disco' | 'Arcade' | 'Figuras' | 'Accesorios';

// Datos solo visuales: no forman parte de la tabla.
export interface Vitrina {
  categoria: Categoria;
  imagen: string;
  forma: 'normal' | 'ancha' | 'alta';
}
