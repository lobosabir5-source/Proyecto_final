import { Component, DestroyRef, HostListener, computed, inject, signal } from '@angular/core';

@Component({
  selector: 'app-home-fondo',
  standalone: true,
  host: { class: 'fixed inset-0 z-0 block pointer-events-none bg-black' },
  template: `
    @for (src of banners; track src; let i = $index) {
      <img [src]="src" alt="" aria-hidden="true"
           class="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1800"
           style="filter: saturate(0.7) contrast(1.05)"
           [class.opacity-100]="i === actual()" [class.opacity-0]="i !== actual()" />
    }
    <!-- Oscurece al bajar -->
    <div class="absolute inset-0 bg-neutral-950" [style.opacity]="oscuridad()"></div>
    <!-- Viñeta -->
    <div class="absolute inset-0" style="background: radial-gradient(ellipse at center, transparent 45%, rgba(10,10,10,0.75) 100%)"></div>
  `
})
export class HomeFondo {
  banners = ['/hero/banner-1.jpeg', '/hero/banner-2.jpeg'];
  actual = signal(0);
  private scroll = signal(0);

  oscuridad = computed(() => {
    const alto = (typeof window !== 'undefined' ? window.innerHeight : 800) * 0.8;
    return 0.35 + 0.55 * Math.min(this.scroll() / alto, 1);
  });

  constructor() {
    const t = setInterval(() => this.actual.update(i => (i + 1) % this.banners.length), 9000);
    inject(DestroyRef).onDestroy(() => clearInterval(t));
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scroll.set(window.scrollY);
  }
}