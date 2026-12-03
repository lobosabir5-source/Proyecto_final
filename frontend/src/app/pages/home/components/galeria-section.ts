import { Component, computed, input } from '@angular/core';
import { Configuracion } from '../../../services/configuracion.service';
import { resolverImagen } from '../../../utils/imagen';

@Component({
  selector: 'app-galeria-section',
  standalone: true,
  host: { class: 'block' },
  template: `
    @if (fotos().length) {
      <section id="galeria" class="px-6 py-24 max-w-6xl mx-auto scroll-mt-20 border-t border-neutral-800">
        <div class="mb-10 max-w-xl">
          <p class="flex items-center gap-3 text-yellow-400 text-xs tracking-[0.3em] font-semibold mb-4">
            <span class="w-8 h-px bg-yellow-400"></span>INSTALACIONES
          </p>
          <h2 class="font-bebas text-5xl sm:text-6xl leading-none">Galería</h2>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 auto-rows-45 md:auto-rows-55 gap-3">
          @for (f of fotos(); track f.id; let i = $index) {
            <figure class="overflow-hidden border border-neutral-800" [class]="i === 0 ? 'col-span-2 row-span-2' : ''">
              <img [src]="f.url" [alt]="f.titulo || 'Instalaciones del gimnasio'" loading="lazy"
                   class="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
            </figure>
          }
        </div>
      </section>
    }
  `
})
export class GaleriaSection {
  config = input<Configuracion | null>(null);

  fotos = computed(() =>
    (this.config()?.secciones ?? [])
      .filter(s => s.clave.toLowerCase().startsWith('galeria'))
      .sort((a, b) => a.orden - b.orden)
      .map(s => ({ id: s.id, titulo: s.titulo, url: resolverImagen(s.imagenUrl) }))
      .filter((f): f is { id: number; titulo: string; url: string } => !!f.url)
  );
}