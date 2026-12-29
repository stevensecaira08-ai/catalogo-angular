import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';

// Abre un <dialog> como ventana modal y lo cierra al presionar fuera de él.
@Directive({
  selector: 'dialog[appVentana]',
  host: { class: 'ventana', '(pointerdown)': 'alPresionar($event)' },
})
export class Ventana {
  private dialogo = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;

  constructor() {
    afterNextRender(() => this.dialogo.showModal());
  }

  alPresionar(evento: PointerEvent) {
    if (evento.target === this.dialogo) this.dialogo.close();
  }
}
