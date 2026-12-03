import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-hero',
  standalone: true,
  imports: [RouterLink],
  host: { class: 'block' },
  template: `
    <section class="relative min-h-[calc(100vh-4rem)] flex items-end">
      <div class="absolute inset-0 bg-linear-to-r from-neutral-950/80 via-neutral-950/30 to-transparent"></div>

      <div class="relative w-full max-w-6xl mx-auto px-6 pb-20 grid lg:grid-cols-[1fr_auto] gap-12 items-end">
        <div class="max-w-2xl">
          <p class="flex items-center gap-3 text-yellow-400 text-xs tracking-[0.3em] font-semibold mb-5">
            <span class="w-8 h-px bg-yellow-400"></span>
            {{ esCliente() ? 'BIENVENIDO DE NUEVO' : 'GIMNASIO PREMIUM' }}
          </p>
          <h1 class="font-bebas text-6xl sm:text-8xl leading-[0.92] mb-6">
            @if (esCliente()) {
              Hola, <span class="text-yellow-400">{{ nombre() }}</span>
            } @else {
              Tu mejor versión<br /><span class="text-yellow-400">empieza hoy</span>
            }
          </h1>
          <p class="text-neutral-300 text-lg leading-relaxed mb-9 max-w-xl">
            {{ descripcion() || 'Entrena con nosotros. Conoce nuestros planes y alcanza tus objetivos.' }}
          </p>
          <div class="flex flex-wrap gap-4">
            <a [routerLink]="esCliente() ? '/cliente/rutinas' : '/login'"
               class="bg-yellow-400 hover:bg-yellow-300 text-neutral-950 font-semibold text-sm px-8 py-3.5 transition-colors">
              {{ esCliente() ? 'Ver mi rutina' : 'Inscribirme' }}
            </a>
            <a href="#planes"
               class="border border-neutral-500 hover:border-yellow-400 hover:text-yellow-400 font-semibold text-sm px-8 py-3.5 transition-colors">
              Ver planes
            </a>
          </div>
        </div>

        <dl class="flex lg:flex-col gap-10 lg:gap-7 lg:border-l border-neutral-700 lg:pl-10">
          <div>
            <dt class="text-[11px] tracking-[0.2em] text-neutral-400 uppercase mb-1">Desde</dt>
            <dd class="font-bebas text-5xl text-yellow-400 leading-none">2019</dd>
          </div>
          @if (totalPlanes() > 0) {
            <div>
              <dt class="text-[11px] tracking-[0.2em] text-neutral-400 uppercase mb-1">Planes</dt>
              <dd class="font-bebas text-5xl text-yellow-400 leading-none">{{ totalPlanes() }}</dd>
            </div>
          }
        </dl>
      </div>
    </section>
  `
})
export class HomeHero {
  nombre = input('');
  esCliente = input(false);
  descripcion = input<string | null | undefined>('');
  totalPlanes = input(0);
}