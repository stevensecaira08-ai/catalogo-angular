import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { formaDe, Producto } from '../producto';
import { Ventana } from '../ventana';

@Component({
  imports: [DecimalPipe, Ventana],
  selector: 'app-detalle-producto',
  styleUrl: './detalle-producto.css',
  templateUrl: './detalle-producto.html',
})
export class DetalleProducto {
  @Input({ required: true }) producto!: Producto;
  @Input() enCarrito = 0;
  @Input() ocupado = false;
  @Input() error = '';

  @Output() agregar = new EventEmitter<Producto>();
  @Output() eliminar = new EventEmitter<Producto>();
  @Output() cerrar = new EventEmitter<void>();

  confirmando = signal(false);
  // Cuadro del giro que se muestra, de 0 a 29.
  cuadro = signal(15);
  forma = formaDe;

  arrastrar(evento: PointerEvent) {
    if (evento.buttons === 0) return;
    const ancho = (evento.currentTarget as HTMLElement).clientWidth;
    const avance = (evento.movementX / ancho) * 40;
    this.cuadro.update((c) => Math.max(0, Math.min(29, c + avance)));
  }

  redondo(n: number): number {
    return Math.round(n);
  }
}
