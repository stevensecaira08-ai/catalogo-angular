import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria, CATEGORIAS, ProductoNuevo } from '../producto';
import { Ventana } from '../ventana';

@Component({
  imports: [ReactiveFormsModule, Ventana],
  selector: 'app-formulario-producto',
  styleUrl: './formulario-producto.css',
  templateUrl: './formulario-producto.html',
})
export class FormularioProducto {
  @Input() ocupado = false;
  @Input() error = '';

  @Output() registrar = new EventEmitter<ProductoNuevo>();
  @Output() cerrar = new EventEmitter<void>();

  categorias = CATEGORIAS;

  // Las mismas reglas que valida la API antes de guardar en PostgreSQL.
  formulario = inject(FormBuilder).group({
    nombre: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    categoria: [null as Categoria | null, Validators.required],
    precio: [
      null as number | null,
      [Validators.required, Validators.min(0.01), Validators.max(99999999.99), Validators.pattern(/^\d+(\.\d{1,2})?$/)],
    ],
    stock: [
      null as number | null,
      [Validators.required, Validators.min(0), Validators.max(2147483647), Validators.pattern(/^\d+$/)],
    ],
    marca: ['', Validators.maxLength(60)],
    descripcion: ['', Validators.maxLength(400)],
  });

  falla(campo: string): boolean {
    const control = this.formulario.get(campo)!;
    return control.invalid && control.touched;
  }

  enviar() {
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid || this.ocupado) return;
    const datos = this.formulario.getRawValue();
    this.registrar.emit({
      nombre: datos.nombre!.trim(),
      categoria: datos.categoria!,
      precio: datos.precio!,
      stock: datos.stock!,
      marca: datos.marca?.trim() || null,
      descripcion: datos.descripcion?.trim() || null,
    });
  }
}
