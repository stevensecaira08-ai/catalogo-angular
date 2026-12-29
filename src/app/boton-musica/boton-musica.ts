import { Component, inject } from '@angular/core';
import { Musica } from './musica';

@Component({
  imports: [],
  selector: 'app-boton-musica',
  styleUrl: './boton-musica.css',
  templateUrl: './boton-musica.html',
})
export class BotonMusica {
  musica = inject(Musica);
}
