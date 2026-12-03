import { Component, input } from '@angular/core';
import { PromocionPublica } from '../../../services/promocion-publica.service';
import { resolverImagen } from '../../../utils/imagen';

@Component({
  selector: 'app-promociones-section',
  standalone: true,
  host: { class: 'block' },
  template: `
    @if (promociones().length > 0) {
      <section id="promociones" class="px-6 pb-24 max-w-6xl mx-auto scroll-mt-20">
        <div class="mb-10 max-w-xl">
          <p class="flex items-center gap-3 text-yellow-400 text-xs tracking-[0.3em] font-semibold mb-4">
            <span class="w-8 h-px bg-yellow-400"></span>PROMOCIONES
          </p>
          <h2 class="font-bebas text-4xl sm:text-5xl leading-none">Vigentes ahora</h2>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (p of promociones(); track p.id) {
            <article class="border border-neutral-800 bg-neutral-900/40 overflow-hidden">
              @if (foto(p.imagenUrl); as src) {
                <img [src]="src" [alt]="p.nombre" loading="lazy" class="h-44 w-full object-cover" />
              }
              <div class="p-6">
                <h3 class="font-semibold text-lg">{{ p.nombre }}</h3>
                <p class="font-bebas text-4xl text-yellow-400 mt-2 leading-none">
                  {{ p.valor }}{{ p.tipo === 'PORCENTAJE' ? '%' : ' Bs' }}
                  <span class="font-sans text-sm text-neutral-400 tracking-normal">de descuento</span>
                </p>
                <p class="text-neutral-500 text-sm mt-3">Hasta el {{ p.fechaFin }}</p>
              </div>
            </article>
          }
        </div>
      </section>
    }
  `
})
export class PromocionesSection {
  promociones = input<PromocionPublica[]>([]);
  foto = resolverImagen;
}