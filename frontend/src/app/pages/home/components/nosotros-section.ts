import { Component, computed, input } from '@angular/core';
import { Configuracion } from '../../../services/configuracion.service';

@Component({
  selector: 'app-nosotros-section',
  standalone: true,
  host: { class: 'block' },
  template: `
    <section id="nosotros" class="px-6 py-24 max-w-6xl mx-auto scroll-mt-20 grid lg:grid-cols-2 gap-12 items-center">
      <div class="flex items-center justify-center">
        <img src="/hero/logo-grande.jpeg" alt="Gold's Gym Premium" loading="lazy"
             class="w-full max-w-xl mix-blend-screen" />
      </div>

      <div>
        <p class="flex items-center gap-3 text-yellow-400 text-xs tracking-[0.3em] font-semibold mb-4">
          <span class="w-8 h-px bg-yellow-400"></span>NOSOTROS
        </p>
        <h2 class="font-bebas text-5xl sm:text-6xl leading-none mb-6">Un lugar para entrenar en serio</h2>

        @if (config()?.descripcion) {
          <p class="text-neutral-400 text-lg leading-relaxed mb-8 whitespace-pre-line">{{ config()?.descripcion }}</p>
        }

        <ul class="mb-8">
          @for (item of ofrece; track item; let i = $index) {
            <li class="flex items-baseline gap-5 py-3.5 border-t border-neutral-800 last:border-b">
              <span class="font-bebas text-yellow-400 text-xl w-7">0{{ i + 1 }}</span>
              <span class="text-lg">{{ item }}</span>
            </li>
          }
        </ul>

        @for (s of secciones(); track s.id) {
          <div class="border-l-2 border-yellow-400 pl-5 mb-5">
            @if (s.titulo) { <h3 class="font-semibold text-white">{{ s.titulo }}</h3> }
            @if (s.contenido) { <p class="text-neutral-400 mt-1 whitespace-pre-line">{{ s.contenido }}</p> }
          </div>
        }
      </div>
    </section>
  `
})
export class NosotrosSection {
  config = input<Configuracion | null>(null);

  ofrece = ['Sala de pesas', 'Cardio', 'Clases aeróbicas', 'Bar saludable'];

  secciones = computed(() =>
    (this.config()?.secciones ?? [])
      .filter(s => !s.clave.toLowerCase().startsWith('galeria') && (s.titulo || s.contenido))
      .sort((a, b) => a.orden - b.orden)
  );
}