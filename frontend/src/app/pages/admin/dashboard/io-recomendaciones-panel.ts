import { DatePipe, KeyValuePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { ModuloIo, PanelIo, SeveridadIo } from '../../../models/io-recomendaciones.models';
import { IoRecomendacionesService } from '../../../services/io-recomendaciones.service';
import { leerErrorApi } from '../../../utils/api-error';

type Filtro = 'TODOS' | ModuloIo;

@Component({
  selector: 'app-io-recomendaciones-panel',
  standalone: true,
  imports: [DatePipe, KeyValuePipe],
  host: { class: 'block lg:col-span-3' },
  template: `
<article class="panel">
  <header class="panel-header">
    <h2 class="panel-title">Resumen general para Gold's Gym</h2>
    <button type="button" class="btn btn-secondary" [disabled]="cargando()" (click)="cargar()">
      {{ cargando() ? 'Calculando...' : 'Recalcular' }}
    </button>
  </header>

  <div class="panel-body space-y-4">
    @if (error()) {
      <div class="alert alert-error" role="alert">{{ error() }}</div>
    }

    @if (panel(); as p) {
      <div class="flex flex-wrap items-center gap-2 text-xs">
        @for (s of severidades; track s) {
          <span class="rounded-full border px-3 py-1 font-semibold" [class]="estilo(s)">{{ etiqueta(s) }}: {{ p.resumen[s] }}</span>
        }
        <span class="ml-auto text-neutral-400">Calculado: {{ p.generadoEn | date:'dd/MM/yyyy HH:mm' }}</span>
      </div>

      @if (p.informeIa; as ia) {
        <div class="rounded-lg border border-yellow-500/40 bg-yellow-400/5 p-4">
          <p class="mb-1 text-xs font-semibold uppercase tracking-wider text-yellow-400">
            Resumen automático - {{ ia.generadoEn | date:'dd/MM/yyyy HH:mm' }}
          </p>
          <p class="whitespace-pre-line text-sm text-neutral-200">{{ resumenVisible(ia.resumen) }}</p>
        </div>
      } @else {
        <p class="text-xs text-neutral-400">Aún no hay resumen de IA; se generará cuando n8n ejecute el flujo programado.</p>
      }

      <div class="flex flex-wrap gap-2" role="tablist">
        @for (f of filtros; track f.valor) {
          <button type="button" role="tab" [attr.aria-selected]="filtro() === f.valor" (click)="filtro.set(f.valor)"
            [class]="filtro() === f.valor
              ? 'rounded-lg bg-yellow-400 px-3 py-1.5 text-sm font-semibold text-neutral-950'
              : 'rounded-lg border border-neutral-600 px-3 py-1.5 text-sm text-neutral-200'">{{ f.texto }}</button>
        }
      </div>

      <ul class="space-y-3">
        @for (r of visibles(); track r.id) {
          <li class="rounded-lg border p-4" [class]="estilo(r.severidad)">
            <div class="flex flex-wrap items-center gap-2">
              <span class="rounded bg-black/30 px-2 py-0.5 text-[11px] font-bold">{{ etiqueta(r.severidad) }}</span>
              <p class="font-semibold">{{ r.titulo }}</p>
            </div>
            <p class="mt-1 text-sm text-neutral-200">{{ r.detalle }}</p>
            <p class="mt-1 text-sm font-medium">→ {{ r.accion }}</p>
            @if (tieneDatos(r.datos)) {
              <details class="mt-2 text-xs text-neutral-300">
                <summary class="cursor-pointer">Ver datos del cálculo</summary>
                <dl class="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 md:grid-cols-3">
                  @for (d of r.datos | keyvalue; track d.key) {
                    <div><dt class="text-neutral-400">{{ d.key }}</dt><dd class="font-semibold">{{ d.value }}</dd></div>
                  }
                </dl>
              </details>
            }
          </li>
        } @empty {
          <li class="empty-state">No hay recomendaciones para este filtro.</li>
        }
      </ul>

      <details class="text-xs text-neutral-400">
        <summary class="cursor-pointer">Supuestos y alcance del cálculo</summary>
        <ul class="mt-2 list-disc space-y-1 pl-5">
          @for (s of p.supuestos; track $index) { <li>{{ s }}</li> }
        </ul>
      </details>
    } @else if (cargando()) {
      <p class="empty-state">Calculando recomendaciones...</p>
    }
  </div>
</article>`,
})
export class IoRecomendacionesPanel implements OnInit {
  private readonly api = inject(IoRecomendacionesService);
  private readonly destroyRef = inject(DestroyRef);

  readonly panel = signal<PanelIo | null>(null);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly filtro = signal<Filtro>('TODOS');

  readonly severidades: SeveridadIo[] = ['ALTA', 'MEDIA', 'BAJA', 'INFO'];
  readonly filtros: { valor: Filtro; texto: string }[] = [
    { valor: 'TODOS', texto: 'Todas' },
    { valor: 'INVENTARIO_BAR', texto: 'Bar' },
    { valor: 'INVENTARIO_INSUMOS', texto: 'Insumos' },
    { valor: 'RECEPCION', texto: 'Recepción' },
  ];

  readonly visibles = computed(() => {
    const lista = this.panel()?.recomendaciones ?? [];
    const f = this.filtro();
    return f === 'TODOS' ? lista : lista.filter(r => r.modulo === f);
  });

  ngOnInit(): void {
    this.cargar();
    // Refresco automático cada 5 minutos mientras el dashboard está abierto
    interval(5 * 60_000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.cargar());
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.api.panel().subscribe({
      next: p => { this.panel.set(p); this.cargando.set(false); },
      error: (e: HttpErrorResponse) => { this.error.set(leerErrorApi(e).mensaje); this.cargando.set(false); },
    });
  }

  tieneDatos(d: Record<string, unknown>): boolean { return Object.keys(d ?? {}).length > 0; }

  resumenVisible(resumen: string): string {
    const lineas = resumen.split(/\r?\n/);
    lineas[0] = "Resumen general para Gold's Gym.";
    return lineas.join('\n');
  }

  etiqueta(s: SeveridadIo): string {
    return { ALTA: 'Alta', MEDIA: 'Media', BAJA: 'Baja', INFO: 'Info' }[s];
  }

  estilo(s: SeveridadIo): string {
    return {
      ALTA: 'border-red-500/50 bg-red-500/10 text-red-200',
      MEDIA: 'border-amber-500/50 bg-amber-500/10 text-amber-200',
      BAJA: 'border-sky-500/50 bg-sky-500/10 text-sky-200',
      INFO: 'border-neutral-600 bg-neutral-800/60 text-neutral-200',
    }[s];
  }
}