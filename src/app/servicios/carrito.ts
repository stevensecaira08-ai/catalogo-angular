import { computed, effect, Injectable, signal } from '@angular/core';
import { WHATSAPP } from '../configuracion';
import { Producto } from '../producto';

const CLAVE = 'ficha-extra-carrito';

export interface LineaCarrito {
  producto: Producto;
  cantidad: number;
}

function leerGuardado(): Record<number, number> {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

// Carrito del navegador: guarda cuántas unidades se eligieron de cada producto.
@Injectable({ providedIn: 'root' })
export class CarritoService {
  private productos = signal<Producto[]>([]);
  private cantidades = signal<Record<number, number>>(leerGuardado());

  // Solo cuenta productos que siguen en la base y nunca más que su stock.
  lineas = computed<LineaCarrito[]>(() =>
    this.productos()
      .map((producto) => ({
        producto,
        cantidad: Math.min(this.cantidades()[producto.id_producto] ?? 0, producto.stock),
      }))
      .filter((linea) => linea.cantidad > 0),
  );
  unidades = computed(() => this.lineas().reduce((suma, l) => suma + l.cantidad, 0));
  total = computed(() => this.lineas().reduce((suma, l) => suma + l.cantidad * l.producto.precio, 0));

  // Enlace que abre WhatsApp con el pedido ya escrito.
  enlaceWhatsapp = computed(() => {
    const detalle = this.lineas().map(
      (l) => `- ${l.cantidad} x ${l.producto.nombre}: $${(l.cantidad * l.producto.precio).toFixed(2)}`,
    );
    const texto = [
      'Hola, Ficha Extra. Quiero hacer este pedido:',
      '',
      ...detalle,
      '',
      `Total: $${this.total().toFixed(2)}`,
    ].join('\n');
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  });

  constructor() {
    effect(() => {
      const datos = JSON.stringify(this.cantidades());
      try {
        localStorage.setItem(CLAVE, datos);
      } catch {
        // Sin almacenamiento, el carrito dura hasta cerrar la página.
      }
    });
  }

  actualizarProductos(productos: Producto[]) {
    this.productos.set(productos);
  }

  cantidadDe(id: number): number {
    return this.lineas().find((l) => l.producto.id_producto === id)?.cantidad ?? 0;
  }

  cambiar(producto: Producto, diferencia: number) {
    const id = producto.id_producto;
    const cantidad = Math.max(0, Math.min(this.cantidadDe(id) + diferencia, producto.stock));
    this.cantidades.update((actuales) => ({ ...actuales, [id]: cantidad }));
  }

  vaciar() {
    this.cantidades.set({});
  }
}
