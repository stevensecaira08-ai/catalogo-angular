import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, inject, Output } from '@angular/core';
import { CarritoService } from '../servicios/carrito';
import { Ventana } from '../ventana';

@Component({
  imports: [DecimalPipe, Ventana],
  selector: 'app-carrito',
  styleUrl: './carrito.css',
  templateUrl: './carrito.html',
})
export class Carrito {
  carrito = inject(CarritoService);
  @Output() cerrar = new EventEmitter<void>();
}
