import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { Producto, Vitrina } from '../producto';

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
  @Input({ required: true }) vitrina!: Vitrina;
  @Input() apagado = false;

  // Aviso al padre con el id del producto comprado.
  @Output() comprar = new EventEmitter<number>();

  salta = signal(false);
  girando = signal(false);

  alComprar() {
    this.salta.set(true);
    this.comprar.emit(this.producto.id);
  }

  // Con el mouse encima, carga los cuadros del giro y luego los muestra.
  async girar(evento: PointerEvent) {
    if (evento.pointerType !== 'mouse') return;
    const cuadros = new Image();
    cuadros.src = `productos/${this.vitrina.imagen}-giro.webp`;
    const tarjeta = evento.currentTarget as HTMLElement | null;
    try {
      await cuadros.decode();
    } catch {
      return;
    }
    if (tarjeta?.matches(':hover')) this.girando.set(true);
  }
}
