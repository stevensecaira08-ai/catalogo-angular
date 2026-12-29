import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, ElementRef, inject, Input, OnInit, signal } from '@angular/core';
import { BotonMusica } from '../boton-musica/boton-musica';
import { Carrito } from '../carrito/carrito';
import { DetalleProducto } from '../detalle-producto/detalle-producto';
import { FormularioProducto } from '../formulario-producto/formulario-producto';
import { Categoria, CATEGORIAS, formaDe, Producto, ProductoNuevo } from '../producto';
import { CarritoService } from '../servicios/carrito';
import { mensajeDeError, ProductosService } from '../servicios/productos';
import { TarjetaProducto } from '../tarjeta-producto/tarjeta-producto';

type Panel = 'ninguno' | 'detalle' | 'formulario' | 'carrito';

@Component({
  imports: [TarjetaProducto, DetalleProducto, FormularioProducto, Carrito, BotonMusica, DecimalPipe],
  selector: 'app-lista-productos',
  styleUrl: './lista-productos.css',
  templateUrl: './lista-productos.html',
})
export class ListaProductos implements OnInit {
  private servicio = inject(ProductosService);
  private pagina = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  carrito = inject(CarritoService);

  // La portada avisa cuando se abre la tienda y se encienden las luces.
  @Input() abierta = false;

  // Datos de GET /productos. Reemplazan al arreglo local de la Actividad 1.
  productos = signal<Producto[]>([]);
  cargando = signal(true);
  errorCarga = signal('');

  categorias = CATEGORIAS;
  categoriaActiva = signal<Categoria | null>(null);
  secciones = computed(() =>
    CATEGORIAS.filter((c) => this.categoriaActiva() === null || c === this.categoriaActiva())
      .map((categoria) => ({
        categoria,
        productos: this.productos().filter((p) => p.categoria === categoria),
      }))
      .filter((seccion) => seccion.productos.length > 0 || this.categoriaActiva() !== null),
  );

  panel = signal<Panel>('ninguno');
  elegido = signal<Producto | null>(null);
  ocupado = signal(false);
  errorPanel = signal('');
  mensaje = signal('');

  forma = formaDe;

  ngOnInit() {
    this.cargar();
  }

  // GET: pide la lista a la API. Se repite después de registrar o eliminar.
  cargar(alTerminar?: () => void) {
    this.cargando.set(true);
    this.servicio.listar().subscribe({
      next: (productos) => {
        this.productos.set(productos);
        this.carrito.actualizarProductos(productos);
        this.errorCarga.set('');
        this.cargando.set(false);
        alTerminar?.();
      },
      error: (error: HttpErrorResponse) => {
        this.errorCarga.set(mensajeDeError(error));
        this.cargando.set(false);
      },
    });
  }

  // POST: guarda el producto en PostgreSQL y actualiza la lista.
  registrar(nuevo: ProductoNuevo) {
    this.empezar();
    this.servicio.crear(nuevo).subscribe({
      next: (creado) => {
        this.terminar(`${creado.nombre} se guardó con el código ${creado.id_producto}.`);
        this.categoriaActiva.set(null);
        this.cargar(() => this.mostrar(creado.id_producto));
      },
      error: (error: HttpErrorResponse) => this.fallar(error),
    });
  }

  // DELETE: borra el producto de PostgreSQL y actualiza la lista.
  eliminar(producto: Producto) {
    this.empezar();
    this.servicio.eliminar(producto.id_producto).subscribe({
      next: () => {
        this.terminar(`${producto.nombre} se eliminó.`);
        this.cargar();
      },
      error: (error: HttpErrorResponse) => this.fallar(error),
    });
  }

  elegir(categoria: Categoria | null) {
    this.categoriaActiva.set(categoria);
    scrollTo({ top: 0 });
  }

  agregar(producto: Producto) {
    this.carrito.cambiar(producto, 1);
    this.mensaje.set(`${producto.nombre} está en tu carrito.`);
  }

  abrir(panel: Panel, producto: Producto | null = null) {
    this.errorPanel.set('');
    this.elegido.set(producto);
    this.panel.set(panel);
  }

  private empezar() {
    this.ocupado.set(true);
    this.errorPanel.set('');
  }

  private terminar(mensaje: string) {
    this.ocupado.set(false);
    this.mensaje.set(mensaje);
    this.panel.set('ninguno');
  }

  private fallar(error: HttpErrorResponse) {
    this.ocupado.set(false);
    this.errorPanel.set(mensajeDeError(error));
  }

  // Lleva la vista hasta el producto recién registrado.
  private mostrar(id: number) {
    setTimeout(() =>
      this.pagina.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: 'center' }),
    );
  }
}
