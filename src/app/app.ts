import { Component, signal } from '@angular/core';
import { ListaProductos } from './lista-productos/lista-productos';
import { PortadaTienda } from './portada-tienda/portada-tienda';

@Component({
  imports: [ListaProductos, PortadaTienda],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  abierta = signal(false);
}
