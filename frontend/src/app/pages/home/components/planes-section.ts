import { Component, input, output } from '@angular/core';
import { Plan } from '../../../models/admin.models';
import { PlanCard } from './plan-card';

@Component({
  selector: 'app-planes-section',
  standalone: true,
  imports: [PlanCard],
  host: { class: 'block' },
  template: `
    <section id="planes" class="px-6 py-24 max-w-6xl mx-auto scroll-mt-20 border-t border-neutral-800">
      <div class="mb-12 max-w-xl">
        <p class="flex items-center gap-3 text-yellow-400 text-xs tracking-[0.3em] font-semibold mb-4">
          <span class="w-8 h-px bg-yellow-400"></span>MEMBRESÍAS
        </p>
        <h2 class="font-bebas text-5xl sm:text-6xl leading-none">Elige tu plan</h2>
      </div>

      @if (cargando()) {
        <p class="text-neutral-400" role="status">Cargando planes disponibles...</p>
      } @else if (error()) {
        <div role="alert">
          <p class="text-neutral-300 mb-4">No se pudieron cargar los planes. Inténtalo de nuevo.</p>
          <button type="button" (click)="reintentar.emit()"
                  class="bg-yellow-400 text-neutral-950 font-semibold px-5 py-3 hover:bg-yellow-300">Reintentar</button>
        </div>
      } @else if (planes().length === 0) {
        <p class="text-neutral-400">No hay planes disponibles por el momento.</p>
      }

      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
        @for (p of planes(); track p.id) {
          <app-plan-card [plan]="p" [esCliente]="esCliente()" [planActual]="planActual()" />
        }
      </div>
    </section>
  `
})
export class PlanesSection {
  planes = input<Plan[]>([]);
  cargando = input(false);
  error = input(false);
  esCliente = input(false);
  planActual = input<string | null>(null);
  reintentar = output<void>();
}