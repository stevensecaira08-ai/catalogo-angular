"""Actividad 2 de Angular: API de productos que usa el catálogo Ficha Extra.

Estudiante: Steven Secaira | Curso: CDIA1-005 | Materia: Base de Datos
Ejecutar con: python -m uvicorn main:app --reload
"""

import os
from decimal import Decimal
from pathlib import Path
from typing import Annotated, Literal

import psycopg
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, status
from fastapi import Path as Ruta
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from psycopg.rows import dict_row
from pydantic import BaseModel, ConfigDict, Field

# La cadena de conexión se lee de una variable de entorno.
# El archivo .env guarda la contraseña y no se entrega.
load_dotenv(Path(__file__).with_name(".env"))
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("Falta la variable de entorno DATABASE_URL (ver .env.example)")

app = FastAPI(title="API de productos", description="Productos de la base ficha_extra")

# CORS: el navegador solo deja que Angular use la API si su origen está permitido.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)

ENTERO_MAXIMO = 2_147_483_647  # límite del tipo INTEGER de PostgreSQL
Categoria = Literal["Consolas", "Juegos en disco", "Arcade", "Figuras", "Accesorios"]
COLUMNAS = """id_producto, nombre, precio, stock, categoria,
              marca, descripcion, incluye, garantia_meses, imagen"""
IdProducto = Annotated[int, Ruta(ge=1, le=ENTERO_MAXIMO, description="Id del producto")]


class ProductoEntrada(BaseModel):
    """Datos que envía el usuario, validados con Pydantic."""

    model_config = ConfigDict(
        str_strip_whitespace=True,  # un nombre con solo espacios cuenta como vacío
        json_schema_extra={"example": {"nombre": "Webcam 4K", "precio": 89.90, "stock": 15, "categoria": "Accesorios"}},
    )

    nombre: str = Field(min_length=1, max_length=100)
    precio: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    stock: int = Field(ge=0, le=ENTERO_MAXIMO)
    categoria: Categoria
    marca: str | None = Field(default=None, max_length=60)
    descripcion: str | None = Field(default=None, max_length=400)
    incluye: str | None = Field(default=None, max_length=200)
    garantia_meses: int = Field(default=0, ge=0, le=120)


class Producto(BaseModel):
    """Producto que devuelve la API."""

    id_producto: int
    nombre: str
    precio: float
    stock: int
    categoria: str
    marca: str | None
    descripcion: str | None
    incluye: str | None
    garantia_meses: int
    imagen: str


def conectar():
    """Abre una conexión; al terminar el bloque with se confirma y se cierra."""
    return psycopg.connect(DATABASE_URL, row_factory=dict_row, connect_timeout=5)


def no_encontrado(id_producto: int) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"No existe el producto con id {id_producto}",
    )


@app.exception_handler(psycopg.OperationalError)
def error_de_conexion(request, error):
    # El detalle se ve solo en la terminal, no en la respuesta.
    print("Error de conexión con PostgreSQL:", error)
    return JSONResponse(status_code=503, content={"detail": "No se pudo conectar con la base de datos"})


@app.exception_handler(psycopg.Error)
def error_de_consulta(request, error):
    # Por ejemplo: la tabla no existe o el usuario no tiene permiso.
    print("Error de PostgreSQL:", error)
    return JSONResponse(status_code=500, content={"detail": "PostgreSQL no pudo completar la consulta"})


@app.get("/productos", response_model=list[Producto])
def listar_productos():
    """Muestra todos los productos."""
    with conectar() as conexion:
        return conexion.execute(
            f"SELECT {COLUMNAS} FROM productos ORDER BY id_producto"
        ).fetchall()


@app.get("/productos/{id_producto}", response_model=Producto)
def obtener_producto(id_producto: IdProducto):
    """Muestra un producto según su id."""
    with conectar() as conexion:
        producto = conexion.execute(
            f"SELECT {COLUMNAS} FROM productos WHERE id_producto = %s",
            (id_producto,),
        ).fetchone()
    if producto is None:
        raise no_encontrado(id_producto)
    return producto


@app.post("/productos", response_model=Producto, status_code=status.HTTP_201_CREATED)
def crear_producto(datos: ProductoEntrada):
    """Crea un producto nuevo."""
    with conectar() as conexion:
        return conexion.execute(
            f"""INSERT INTO productos
                    (nombre, precio, stock, categoria, marca, descripcion, incluye, garantia_meses)
                VALUES
                    (%(nombre)s, %(precio)s, %(stock)s, %(categoria)s,
                     %(marca)s, %(descripcion)s, %(incluye)s, %(garantia_meses)s)
                RETURNING {COLUMNAS}""",
            datos.model_dump(),
        ).fetchone()


@app.put("/productos/{id_producto}", response_model=Producto)
def actualizar_producto(id_producto: IdProducto, datos: ProductoEntrada):
    """Cambia los datos de un producto."""
    with conectar() as conexion:
        producto = conexion.execute(
            f"""UPDATE productos
                SET nombre = %(nombre)s, precio = %(precio)s, stock = %(stock)s,
                    categoria = %(categoria)s, marca = %(marca)s, descripcion = %(descripcion)s,
                    incluye = %(incluye)s, garantia_meses = %(garantia_meses)s
                WHERE id_producto = %(id_producto)s
                RETURNING {COLUMNAS}""",
            {**datos.model_dump(), "id_producto": id_producto},
        ).fetchone()
    if producto is None:
        raise no_encontrado(id_producto)
    return producto


@app.delete("/productos/{id_producto}")
def eliminar_producto(id_producto: IdProducto):
    """Elimina un producto."""
    with conectar() as conexion:
        eliminado = conexion.execute(
            "DELETE FROM productos WHERE id_producto = %s RETURNING id_producto",
            (id_producto,),
        ).fetchone()
    if eliminado is None:
        raise no_encontrado(id_producto)
    return {"mensaje": f"Producto {id_producto} eliminado"}
