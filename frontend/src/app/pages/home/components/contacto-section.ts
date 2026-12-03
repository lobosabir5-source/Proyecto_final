import { Component, computed, input } from '@angular/core';
import { Configuracion } from '../../../services/configuracion.service';
import { RedIcono, filtrarRedes, norm } from './red-icono';

@Component({
  selector: 'app-contacto-section',
  standalone: true,
  imports: [RedIcono],
  host: { class: 'block' },
  template: `
    <section id="contacto" class="px-6 py-24 max-w-6xl mx-auto scroll-mt-20 grid lg:grid-cols-2 gap-12 items-center">
      <div class="flex items-center justify-center">
        <img src="/hero/nosotros.jpeg" alt="Gold's Gym Premium" loading="lazy"
             class="w-full max-w-md mix-blend-screen" />
      </div>

      <div>
        <p class="flex items-center gap-3 text-yellow-400 text-xs tracking-[0.3em] font-semibold mb-4">
          <span class="w-8 h-px bg-yellow-400"></span>CONTACTO
        </p>
        <h2 class="font-bebas text-5xl sm:text-6xl leading-none mb-8">Hablemos</h2>

        @for (t of telefonos(); track t.id) {
          <a [href]="t.whatsapp ? whatsapp(t.numero) : 'tel:' + t.numero"
             [attr.target]="t.whatsapp ? '_blank' : null" rel="noopener noreferrer"
             class="group flex items-center justify-between py-5 border-y border-neutral-800 hover:border-yellow-400 transition-colors">
            <span class="text-neutral-400">{{ t.etiqueta || 'Teléfono' }}{{ t.whatsapp ? ' · WhatsApp' : '' }}</span>
            <span class="font-bebas text-3xl tracking-wide group-hover:text-yellow-400 transition-colors">{{ t.numero }}</span>
          </a>
        }

        <div class="flex flex-wrap gap-3 mt-6">
          @for (r of redes(); track r.id) {
            <a [href]="r.url" target="_blank" rel="noopener noreferrer"
               class="flex items-center gap-3 border border-neutral-700 px-5 py-3 text-sm font-semibold text-neutral-200 hover:border-yellow-400 hover:text-yellow-400 transition-colors">
              <app-red-icono [plataforma]="r.plataforma" [size]="18" />
              {{ r.plataforma }}
            </a>
          }
        </div>
      </div>
    </section>
  `
})
export class ContactoSection {
  config = input<Configuracion | null>(null);

  telefonos = computed(() =>
    (this.config()?.telefonos ?? []).filter(t => norm(t.etiqueta).includes('recepcion'))
  );
  redes = computed(() => filtrarRedes(this.config()?.redesSociales));

  whatsapp = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`;
}