import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { Producto } from '../producto';

@Component({
  imports: [DecimalPipe],
  selector: 'app-tarjeta-producto',
  styleUrl: './tarjeta-producto.css',
  templateUrl: './tarjeta-producto.html',
  host: {
    '[class.apagado]': 'apagado',
    '[class.agotado]': 'producto.stock === 0',
    '[inert]': 'apagado',
    '(pointerenter)': 'girar($event)',
    '(pointerleave)': 'girando.set(false)',
  },
})
export class TarjetaProducto {
  // Datos que llegan desde el padre, lista-productos.
  @Input({ required: true }) producto!: Producto;
  @Input() enCarrito = 0;
  @Input() apagado = false;

  // Avisos al padre: agregar al carrito y ver los datos del producto.
  @Output() agregar = new EventEmitter<Producto>();
  @Output() ver = new EventEmitter<Producto>();

  salta = signal(false);
  girando = signal(false);

  alAgregar() {
    this.salta.set(true);
    this.agregar.emit(this.producto);
  }

  // Con el mouse encima, carga los cuadros del giro y luego los muestra.
  async girar(evento: PointerEvent) {
    if (evento.pointerType !== 'mouse') return;
    const cuadros = new Image();
    cuadros.src = `productos/${this.producto.imagen}-giro.webp`;
    const tarjeta = evento.currentTarget as HTMLElement | null;
    try {
      await cuadros.decode();
    } catch {
      return;
    }
    if (tarjeta?.matches(':hover')) this.girando.set(true);
  }
}
