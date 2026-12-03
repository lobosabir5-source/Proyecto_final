import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Plan } from '../../../models/admin.models';
import { resolverImagen } from '../../../utils/imagen';

@Component({
  selector: 'app-plan-card',
  standalone: true,
  imports: [RouterLink],
  host: { class: 'block h-full' },
  template: `
    <article class="relative h-full flex flex-col border bg-neutral-950/85 backdrop-blur-sm p-7 transition-colors"
             [class]="plan().destacado ? 'border-yellow-400' : 'border-neutral-800 hover:border-neutral-600'">

      @if (plan().destacado) {
        <span class="absolute -top-3 left-7 bg-yellow-400 text-neutral-950 text-[10px] font-bold tracking-widest px-3 py-1 uppercase">Recomendado</span>
      }

      @if (imagen(); as src) {
        <img [src]="src" [alt]="plan().nombre" loading="lazy" class="h-36 w-[calc(100%+3.5rem)] max-w-none -mx-7 -mt-7 mb-6 object-cover" />
      }

      <h3 class="font-bebas text-3xl leading-none">{{ plan().nombre }}</h3>
      <p class="text-xs text-neutral-500 mt-2">{{ plan().horario || plan().descripcion || 'Consulta los horarios en recepción' }}</p>

      <p class="mt-6 mb-6 flex items-baseline gap-2">
        <span class="font-bebas text-5xl text-yellow-400 leading-none">{{ plan().precio }}</span>
        <span class="text-sm text-neutral-400">Bs · {{ plan().duracionDias }} días</span>
      </p>

      <ul class="space-y-2.5 border-t border-neutral-800 pt-5 mb-7 text-sm text-neutral-300 flex-1">
        @for (b of beneficios(); track $index) {
          <li class="flex items-start gap-2.5">
            <span class="text-yellow-400 leading-5">—</span>
            <span>{{ b }}</span>
          </li>
        }
      </ul>

      @if (planActual(); as actual) {
        <p class="text-center py-3 text-sm font-semibold border border-neutral-700 text-neutral-300">
          {{ actual === plan().nombre ? 'Tu plan actual' : 'Ya elegiste un plan' }}
        </p>
      } @else {
        <a [routerLink]="esCliente() ? '/cliente/suscripcion' : '/registro'"
           class="block text-center py-3 font-semibold text-sm transition-colors"
           [class]="plan().destacado
             ? 'bg-yellow-400 text-neutral-950 hover:bg-yellow-300'
             : 'border border-neutral-600 hover:border-yellow-400 hover:text-yellow-400'">
          Elegir plan
        </a>
      }
    </article>
  `
})
export class PlanCard {
  plan = input.required<Plan>();
  esCliente = input(false);
  planActual = input<string | null>(null);

  imagen = computed(() => resolverImagen(this.plan().imagenUrl));
  beneficios = computed(() => this.plan().beneficios?.filter(b => !!b?.trim()) ?? []);
}