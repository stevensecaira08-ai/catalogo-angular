import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  OnDestroy,
  Output,
  ViewChild,
  signal,
} from '@angular/core';
import { BotonMusica } from '../boton-musica/boton-musica';
import { Persiana } from './persiana';

const suave = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const tramo = (t: number, desde: number, hasta: number) =>
  Math.min(1, Math.max(0, (t - desde) / (hasta - desde)));

@Component({
  imports: [BotonMusica],
  selector: 'app-portada-tienda',
  styleUrl: './portada-tienda.css',
  templateUrl: './portada-tienda.html',
})
export class PortadaTienda implements AfterViewInit, OnDestroy {
  @ViewChild('raiz') raiz!: ElementRef<HTMLElement>;
  @ViewChild('lienzo') lienzo!: ElementRef<HTMLCanvasElement>;

  // Avisa a la tienda si está abierta o cerrada.
  @Output() abierta = new EventEmitter<boolean>();

  fase = signal<'cerrada' | 'ficha' | 'abriendo' | 'cerrando' | 'abierta'>('cerrada');
  sinGl = signal(false);

  private persiana?: Persiana;
  private sube = 0;
  private inicio = 0;
  private cuadro = 0;
  private foco = { x: 0.5, y: 0.35 };
  private meta = { x: 0.5, y: 0.35 };
  private hayPuntero = false;
  private sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private medir = () => this.persiana?.ajustar();

  async ngAfterViewInit() {
    try {
      await document.fonts.load('100px "Dela Gothic One"');
      this.persiana = new Persiana(this.lienzo.nativeElement);
      this.persiana.ajustar();
    } catch {
      this.sinGl.set(true);
    }
    addEventListener('resize', this.medir);
    this.cuadro = requestAnimationFrame(this.animar);
  }

  ngOnDestroy() {
    removeEventListener('resize', this.medir);
    cancelAnimationFrame(this.cuadro);
  }

  apuntar(evento: PointerEvent) {
    this.hayPuntero = true;
    this.meta = { x: evento.clientX / innerWidth, y: evento.clientY / innerHeight };
  }

  abrir() {
    if (this.fase() !== 'cerrada') return;
    this.fase.set('ficha');
    this.inicio = performance.now();
  }

  cerrar() {
    if (this.fase() !== 'abierta') return;
    this.fase.set('cerrando');
    this.inicio = performance.now();
    this.cuadro = requestAnimationFrame(this.animar);
  }

  private animar = (ahora: number) => {
    const t = Math.max(0, (ahora - this.inicio) / 1000);
    const fase = this.fase();

    if (fase === 'ficha' && (t > 0.62 || this.sinMovimiento)) {
      this.fase.set('abriendo');
      this.inicio = ahora;
    } else if (fase === 'abriendo') {
      this.abriendo(this.sinMovimiento ? 99 : t);
    } else if (fase === 'cerrando') {
      this.sube = this.sinMovimiento ? 0 : 1 - tramo(t, 0, 0.75) ** 2;
      if (this.sube === 0) {
        this.fase.set('cerrada');
        this.abierta.emit(false);
      }
    }

    // La luz sigue al puntero; en el celular se mueve sola.
    if (!this.hayPuntero && !this.sinMovimiento) {
      this.meta = { x: 0.5 + Math.sin(ahora / 1700) * 0.34, y: 0.32 + Math.cos(ahora / 2300) * 0.14 };
    }
    this.foco.x += (this.meta.x - this.foco.x) * 0.12;
    this.foco.y += (this.meta.y - this.foco.y) * 0.12;

    this.raiz.nativeElement.style.setProperty('--sube', String(this.sube));
    this.persiana?.dibujar(this.sube, this.foco, ahora / 1000);

    if (this.fase() !== 'abierta') this.cuadro = requestAnimationFrame(this.animar);
  };

  // Primero se cuela una línea de luz, luego la persiana sube de golpe.
  private abriendo(t: number) {
    const rendija = 0.035 * (1 - (1 - tramo(t, 0.4, 0.75)) ** 3);
    const temblor = t > 1 && t < 2.6 ? Math.sin(t * 90) * 0.0012 : 0;
    this.sube = rendija + (1 - rendija) * suave(tramo(t, 1, 3.1)) + temblor;
    if (t > 1.75) this.abierta.emit(true);
    if (t >= 3.1) {
      this.sube = 1;
      this.fase.set('abierta');
    }
  }
}
