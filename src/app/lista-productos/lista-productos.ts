import { DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { BotonMusica } from '../boton-musica/boton-musica';
import { Categoria, Producto, Vitrina } from '../producto';
import { TarjetaProducto } from '../tarjeta-producto/tarjeta-producto';

@Component({
  imports: [TarjetaProducto, BotonMusica, DecimalPipe],
  selector: 'app-lista-productos',
  styleUrl: './lista-productos.css',
  templateUrl: './lista-productos.html',
})
export class ListaProductos {
  // La portada avisa cuando se abre la tienda y se encienden las luces.
  @Input() abierta = false;

  // Arreglo local de ocho productos: id, nombre, precio y stock.
  productos: Producto[] = [
    { id: 1, nombre: 'Consola Nébula', precio: 499.99, stock: 5 },
    { id: 2, nombre: 'Turbo Drift', precio: 59.99, stock: 8 },
    { id: 3, nombre: 'Mini arcade', precio: 129.0, stock: 1 },
    { id: 4, nombre: 'Robot Centinela', precio: 74.5, stock: 2 },
    { id: 5, nombre: 'Portátil Brinco', precio: 189.9, stock: 3 },
    { id: 6, nombre: 'Reino Perdido', precio: 49.99, stock: 0 },
    { id: 7, nombre: 'Control Trébol', precio: 64.99, stock: 6 },
    { id: 8, nombre: 'Dragón Brasa', precio: 34.9, stock: 4 },
  ];

  // Imagen y categoría de cada producto, según su id.
  vitrinas: Record<number, Vitrina> = {
    1: { categoria: 'Consolas', imagen: 'consola', forma: 'ancha' },
    2: { categoria: 'Juegos en disco', imagen: 'turbo', forma: 'normal' },
    3: { categoria: 'Arcade', imagen: 'arcade', forma: 'alta' },
    4: { categoria: 'Figuras', imagen: 'mecha', forma: 'alta' },
    5: { categoria: 'Consolas', imagen: 'portatil', forma: 'normal' },
    6: { categoria: 'Juegos en disco', imagen: 'reino', forma: 'normal' },
    7: { categoria: 'Accesorios', imagen: 'control', forma: 'ancha' },
    8: { categoria: 'Figuras', imagen: 'dragon', forma: 'normal' },
  };

  categorias: Categoria[] = ['Consolas', 'Juegos en disco', 'Arcade', 'Figuras', 'Accesorios'];
  categoriaActiva: Categoria | null = null;

  unidades = 0;
  total = 0;
  mensaje = '';

  elegir(categoria: Categoria | null) {
    this.categoriaActiva = categoria;
  }

  estaApagado(id: number): boolean {
    return this.categoriaActiva !== null && this.vitrinas[id].categoria !== this.categoriaActiva;
  }

  // Se ejecuta cuando una tarjeta avisa con @Output() que se compró su producto.
  descontar(id: number) {
    const comprado = this.productos.find((p) => p.id === id);
    if (!comprado || comprado.stock === 0) return;

    this.productos = this.productos.map((p) => (p.id === id ? { ...p, stock: p.stock - 1 } : p));

    const quedan = comprado.stock - 1;
    this.unidades++;
    this.total += comprado.precio;
    this.mensaje =
      quedan === 0
        ? `Compraste ${comprado.nombre}. Era la última unidad.`
        : `Compraste ${comprado.nombre}. Quedan ${quedan}.`;
  }
}
