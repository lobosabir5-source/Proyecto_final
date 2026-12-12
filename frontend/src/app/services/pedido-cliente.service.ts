import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { PaginaProductosBar } from '../models/producto-bar.models';
import { PaginaMetodosPagoBar } from '../models/metodo-pago-bar.models';
import { PaginaPedidosBar, PedidoBar } from '../models/pedido-bar.models';

export interface PedidoClienteDatos {
  metodoPagoId: number;
  items: { productoId: number; cantidad: number }[];
}

@Injectable({ providedIn: 'root' })
export class PedidoClienteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/cliente/bar`;

  productos(pagina = 0, nombre = ''): Observable<PaginaProductosBar> {
    let params = new HttpParams().set('page', pagina);
    if (nombre.trim()) params = params.set('nombre', nombre.trim());
    return this.http.get<PaginaProductosBar>(`${this.url}/productos`, { params });
  }

  metodos(): Observable<PaginaMetodosPagoBar> {
    return this.http.get<PaginaMetodosPagoBar>(`${this.url}/metodos-pago`);
  }

  crear(datos: PedidoClienteDatos): Observable<PedidoBar> {
    return this.http.post<PedidoBar>(`${this.url}/pedidos`, datos);
  }

  misPedidos(pagina = 0): Observable<PaginaPedidosBar> {
    return this.http.get<PaginaPedidosBar>(`${this.url}/pedidos`, {
      params: new HttpParams().set('page', pagina),
    });
  }
}