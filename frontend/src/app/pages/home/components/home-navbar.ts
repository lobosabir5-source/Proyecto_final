import { Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Configuracion } from '../../../services/configuracion.service';
import { RedIcono, filtrarRedes } from './red-icono';

const MENU_CLIENTE = [
  { seccion: 'Mi cuenta', items: [
    { label: 'Mi carnet', route: '/cliente/carnet' },
    { label: 'Mi panel',       route: '/cliente/panel' },
    { label: 'Mi suscripción', route: '/cliente/suscripcion' },
    { label: 'Mi perfil',      route: '/cliente/perfil' },
  ]},
  { seccion: 'Entrenamiento', items: [
    { label: 'Mis rutinas',     route: '/cliente/rutinas' },
    { label: 'Mis asistencias', route: '/cliente/asistencias' },
  ]},
  { seccion: 'Pagos y trámites', items: [
    { label: 'Mis pagos', route: '/cliente/pagos' },
    { label: 'Permisos',  route: '/cliente/permisos' },
  ]},
  { seccion: 'Beneficios', items: [
    { label: 'Promociones', route: '/cliente/promociones' },
  ]},
  { seccion: 'Bar', items: [
    { label: 'Pedir al bar', route: '/cliente/pedidos-bar' },
  ]},
];

@Component({
  selector: 'app-home-navbar',
  standalone: true,
  imports: [RouterLink, RedIcono],
  host: { class: 'fixed top-0 inset-x-0 z-50 block' },
  template: `
    <header class="flex items-center justify-between px-5 sm:px-8 h-16 bg-neutral-950/95 backdrop-blur border-b border-yellow-500/20 shadow-lg shadow-black/40">
      <a href="#" class="flex items-center gap-3" aria-label="Gold's Gym Premium - Inicio">
        <img src="/logo.jpeg" alt="Gold's Gym Premium" class="w-12 h-12 rounded-full object-cover" />
        <span class="hidden sm:block font-bebas text-xl tracking-widest leading-none">
          {{ config()?.nombreComercial || "GOLD'S GYM" }}
        </span>
      </a>

      <nav class="hidden lg:flex items-center gap-7 text-sm font-medium text-neutral-300">
        @for (l of links; track l.href) {
          <a [href]="l.href" class="hover:text-yellow-400 transition-colors">{{ l.texto }}</a>
        }
      </nav>

      <div class="flex items-center gap-3">
        <div class="hidden sm:flex items-center gap-3 pr-1">
          @for (r of redes(); track r.id) {
            <a [href]="r.url" target="_blank" rel="noopener noreferrer"
               [attr.aria-label]="r.plataforma" [attr.title]="r.plataforma"
               class="text-neutral-300 hover:text-yellow-400 transition-colors">
              <app-red-icono [plataforma]="r.plataforma" [size]="20" />
            </a>
          }
        </div>

        @if (esCliente()) {
          <div class="relative">
            <button type="button" (click)="abierto.set(!abierto())"
              class="border border-yellow-400 px-4 py-2 text-sm font-semibold text-yellow-400 hover:bg-yellow-400 hover:text-neutral-950 transition-colors">
              {{ nombre() }} {{ abierto() ? '▴' : '▾' }}
            </button>
            @if (abierto()) {
              <div class="absolute right-0 mt-2 w-60 max-h-[80vh] overflow-y-auto bg-neutral-900 border border-yellow-500/30 shadow-xl">
                @for (g of menu; track g.seccion) {
                  <p class="px-4 pt-3 pb-1 text-[10px] tracking-[0.3em] text-yellow-400/70 uppercase">{{ g.seccion }}</p>
                  @for (i of g.items; track i.route) {
                    <a [routerLink]="i.route" (click)="abierto.set(false)"
                       class="block px-4 py-2 text-sm text-neutral-300 hover:bg-yellow-400/10 hover:text-yellow-300">{{ i.label }}</a>
                  }
                }
                <button type="button" (click)="logout.emit()"
                  class="w-full text-left px-4 py-3 mt-2 border-t border-yellow-500/20 text-sm text-yellow-300 hover:bg-yellow-400 hover:text-neutral-950">
                  Cerrar sesión
                </button>
              </div>
            }
          </div>
        } @else {
          <a routerLink="/registro"
             class="hidden sm:inline-flex bg-yellow-400 px-5 py-2 text-sm font-semibold text-neutral-950 hover:bg-yellow-300 transition-colors">Registrarme</a>
          <a routerLink="/login"
             class="border border-yellow-400 px-5 py-2 text-sm font-semibold text-yellow-400 hover:bg-yellow-400 hover:text-neutral-950 transition-colors">Iniciar sesión</a>
        }
      </div>
    </header>
  `
})
export class HomeNavbar {
  config = input<Configuracion | null>(null);
  nombre = input('');
  esCliente = input(false);
  logout = output<void>();

  abierto = signal(false);
  menu = MENU_CLIENTE;
  redes = computed(() => filtrarRedes(this.config()?.redesSociales));
  links = [
    { href: '#nosotros', texto: 'Nosotros' },
    { href: '#planes', texto: 'Planes' },
    { href: '#galeria', texto: 'Galería' },
    { href: '#horarios', texto: 'Horarios' },
    { href: '#ubicacion', texto: 'Ubicación' },
    { href: '#contacto', texto: 'Contacto' },
  ];
}