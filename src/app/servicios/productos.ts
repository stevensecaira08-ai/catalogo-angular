import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_API } from '../configuracion';
import { Producto, ProductoNuevo } from '../producto';

const ESPERA = { timeout: 8000 };

// Servicio que se comunica con FastAPI por medio de HttpClient.
@Injectable({ providedIn: 'root' })
export class ProductosService {
  private http = inject(HttpClient);
  private url = `${URL_API}/productos`;

  listar(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.url, ESPERA);
  }

  crear(producto: ProductoNuevo): Observable<Producto> {
    return this.http.post<Producto>(this.url, producto, ESPERA);
  }

  eliminar(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.url}/${id}`, ESPERA);
  }
}

// Convierte el error de HttpClient en un mensaje para la pantalla.
export function mensajeDeError(error: HttpErrorResponse): string {
  if (error.status === 0) return 'La API no responde. Revisa que el servidor de FastAPI esté encendido.';
  if (error.status === 503) return 'La API responde, pero no pudo conectarse con PostgreSQL.';
  if (error.status === 500) return 'PostgreSQL no pudo completar la consulta. Revisa la tabla y los permisos.';
  if (error.status === 422) return 'La API rechazó los datos. Revisa los campos del formulario.';
  if (error.status === 404) return 'Ese producto ya no existe en la base de datos.';
  return `La API devolvió un error (${error.status}). Inténtalo otra vez.`;
}
