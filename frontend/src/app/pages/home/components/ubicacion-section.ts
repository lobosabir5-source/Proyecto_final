import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-ubicacion-section',
  standalone: true,
  host: { class: 'block' },
  template: `
    <section id="ubicacion" class="px-6 py-20 lg:pl-12 scroll-mt-20">
      <p class="flex items-center gap-3 text-yellow-400 text-xs tracking-[0.3em] font-semibold mb-4">
        <span class="w-8 h-px bg-yellow-400"></span>UBICACIÓN
      </p>
      <h2 class="font-bebas text-4xl sm:text-5xl leading-none mb-8">Dónde encontrarnos</h2>
      <p class="text-xl text-neutral-200 leading-snug mb-8">{{ direccion() || 'Consulta nuestra dirección en recepción' }}</p>
      @if (direccion()) {
        <a [href]="mapa()" target="_blank" rel="noopener noreferrer"
           class="inline-block border border-neutral-600 hover:border-yellow-400 hover:text-yellow-400 font-semibold text-sm px-8 py-3.5 transition-colors">
          Abrir en Google Maps
        </a>
      }
    </section>
  `
})
export class UbicacionSection {
  direccion = input<string | null | undefined>('');
  mapa = computed(() => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(this.direccion() ?? ''));
}