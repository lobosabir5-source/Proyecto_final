import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import { PedidoBarService } from '../../../services/pedido-bar.service';
import { PedidoBar } from '../../../models/pedido-bar.models';
import { UiTable } from '../../../shared/ui/ui-table/ui-table';
import { Paginador } from '../../../shared/ui/paginador/paginador';

@Component({
  selector: 'app-pedidos-bar',
  standalone: true,
  imports: [DecimalPipe, DatePipe, UiTable, Paginador],
  templateUrl: './pedidos-bar.html',
  styleUrl: './pedidos-bar.css',
})
export class PedidosBar implements OnInit {
  private readonly pedidoService = inject(PedidoBarService);

  readonly pedidos = signal<PedidoBar[]>([]);
  readonly pedidoSeleccionado = signal<PedidoBar | null>(null);
  readonly cargando = signal(false);
  readonly error = signal('');

  readonly paginaPedidos = signal(0);
  readonly totalPaginas = signal(0);
  readonly totalElementos = signal(0);

  ngOnInit(): void {
    this.cargarPedidos();
  }

  cargarPedidos(pagina = 0): void {
    this.cargando.set(true);
    this.pedidoService.listar(pagina).subscribe({
      next: r => {
        this.pedidos.set(r.content);
        this.paginaPedidos.set(r.number);
        this.totalPaginas.set(r.totalPages);
        this.totalElementos.set(r.totalElements);
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(this.obtenerError(e));
        this.cargando.set(false);
      },
    });
  }

  verDetalle(pedido: PedidoBar): void {
    this.pedidoService.obtener(pedido.id).subscribe({
      next: r => this.pedidoSeleccionado.set(r),
      error: (e: HttpErrorResponse) => this.error.set(this.obtenerError(e)),
    });
  }

  private obtenerError(error: HttpErrorResponse): string {
    if (error.status === 0) return 'No se pudo conectar con el servidor.';
    if (error.status === 403) return 'No tienes permisos para realizar esta operación.';
    if (typeof error.error?.message === 'string') return error.error.message;
    return 'Ocurrió un error al procesar la solicitud.';
  }
}