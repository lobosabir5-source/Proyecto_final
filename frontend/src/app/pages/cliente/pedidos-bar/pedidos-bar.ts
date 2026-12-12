import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { PedidoClienteService } from '../../../services/pedido-cliente.service';
import { ProductoBar } from '../../../models/producto-bar.models';
import { PedidoBar } from '../../../models/pedido-bar.models';
import { leerErrorApi } from '../../../utils/api-error';
import { PageHeader } from '../components/page-header';

@Component({
  selector: 'app-pedidos-bar-cliente',
  standalone: true,
  imports: [FormsModule, DatePipe, PageHeader],
  host: { class: 'block' },
  template: `
    <app-page-header eyebrow="Bar" titulo="Bar del gimnasio" />
    <p class="mb-6 -mt-4 text-sm text-neutral-400">
      Consulta los productos disponibles. Para pedir, acércate a recepción.
    </p>

    @if (error()) { <p role="alert" class="mb-4 text-red-400">{{ error() }}</p> }

    <section>
      <input type="search" [ngModel]="texto()" (ngModelChange)="buscar($event)" maxlength="60"
             placeholder="Buscar producto"
             class="mb-4 w-full max-w-md border border-white/10 bg-[#111] px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-yellow-400 focus:outline-none" />

      @if (cargando()) {
        <p class="text-neutral-400">Cargando productos...</p>
      } @else if (!productos().length) {
        <p class="border border-white/10 bg-[#111] p-8 text-center text-neutral-400">No hay productos disponibles.</p>
      } @else {
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          @for (p of productos(); track p.id) {
            <article class="border border-white/10 bg-[#111] p-4">
              <h3 class="font-bold">{{ p.nombre }}</h3>
              <p class="text-xs text-neutral-400">{{ p.categoriaNombre }}</p>
              <p class="mt-2 text-yellow-400">Bs {{ p.precio }}</p>
              <p class="text-xs text-neutral-500">Disponibles: {{ p.stock }}</p>
            </article>
          }
        </div>
        <div class="mt-4 flex items-center justify-between text-sm text-neutral-400">
          <button type="button" [disabled]="pag() === 0" (click)="irA(pag() - 1)"
                  class="border border-white/20 px-3 py-1 disabled:opacity-40">Anterior</button>
          <span>Página {{ pag() + 1 }} de {{ totalPag() }}</span>
          <button type="button" [disabled]="pag() >= totalPag() - 1" (click)="irA(pag() + 1)"
                  class="border border-white/20 px-3 py-1 disabled:opacity-40">Siguiente</button>
        </div>
      }
    </section>

    <section class="mt-10">
      <h2 class="mb-3 text-[11px] uppercase tracking-[0.3em] text-yellow-400">Mis pedidos</h2>
      @if (!pedidos().length) {
        <p class="border border-white/10 bg-[#111] p-6 text-sm text-neutral-400">Todavía no tienes pedidos.</p>
      } @else {
        <div class="overflow-x-auto border border-white/10 bg-[#111]">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="text-[10px] uppercase tracking-[0.25em] text-yellow-400/80">
                <th class="p-3">Fecha</th>
                <th class="p-3">Detalle</th>
                <th class="p-3">Total</th>
                <th class="p-3">Estado</th>
                <th class="p-3">Pago</th>
              </tr>
            </thead>
            <tbody>
              @for (p of pedidos(); track p.id) {
                <tr class="border-t border-white/5">
                  <td class="p-3">{{ p.fechaPedido | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td class="p-3 text-neutral-300">{{ resumen(p) }}</td>
                  <td class="p-3 font-semibold text-yellow-300">Bs {{ p.total }}</td>
                  <td class="p-3">{{ p.estado === 1 ? 'Registrada' : 'Finalizada' }}</td>
                  <td class="p-3">{{ p.estadoPago === 1 ? 'Pagado' : 'Pendiente' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
})
export class PedidosBarClienteComponent {
  private readonly api = inject(PedidoClienteService);

  readonly productos = signal<ProductoBar[]>([]);
  readonly pedidos = signal<PedidoBar[]>([]);
  readonly texto = signal('');
  readonly pag = signal(0);
  readonly totalPag = signal(1);
  readonly cargando = signal(true);
  readonly error = signal('');

  constructor() {
    this.cargarProductos();
    this.cargarPedidos();
  }

  private fallo(e: HttpErrorResponse) {
    this.error.set(leerErrorApi(e).mensaje);
    this.cargando.set(false);
  }

  cargarProductos(): void {
    this.cargando.set(true);
    this.api.productos(this.pag(), this.texto()).subscribe({
      next: r => {
        this.productos.set(r.content.filter(p => p.stock > 0));
        this.totalPag.set(Math.max(1, r.totalPages));
        this.cargando.set(false);
      },
      error: e => this.fallo(e),
    });
  }

  cargarPedidos(): void {
    this.api.misPedidos(0).subscribe({ next: r => this.pedidos.set(r.content), error: e => this.fallo(e) });
  }

  buscar(v: string) { this.texto.set(v); this.pag.set(0); this.cargarProductos(); }
  irA(n: number) { this.pag.set(n); this.cargarProductos(); }

  resumen(p: PedidoBar): string {
    return p.items.map(i => `${i.cantidad}× ${i.nombre}`).join(', ');
  }
}