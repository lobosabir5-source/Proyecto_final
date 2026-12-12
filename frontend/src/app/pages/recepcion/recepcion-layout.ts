import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface NavItem { label: string; route: string; }
type Tema = 'oscuro' | 'claro';

@Component({
  selector: 'app-recepcion-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  host: { class: 'block' },
  templateUrl: './recepcion-layout.html',
  styleUrl: './recepcion-layout.css'
})
export class RecepcionLayoutComponent {
  private readonly auth = inject(AuthService);

  usuario = computed(() => this.auth.nombreVisible());

  readonly inicial = computed(() =>
    (this.auth.nombreVisible() || '?').charAt(0).toUpperCase()
  );

  menu: { seccion: string; items: NavItem[] }[] = [
    {
      seccion: 'Recepción',
      items: [
        { label: 'Inicio',        route: '/recepcion/inicio' },
        { label: 'Clientes',      route: '/recepcion/clientes' },
        { label: 'Asistencias',   route: '/recepcion/asistencias' },
        { label: 'Suscripciones', route: '/recepcion/suscripciones' },
        { label: 'Rutinas',       route: '/recepcion/rutinas' },
      ]
    },
    {
      seccion: 'Finanzas',
      items: [
        { label: 'Pagos',    route: '/recepcion/pagos' },
        { label: 'Caja',     route: '/recepcion/caja' },
        { label: 'Permisos', route: '/recepcion/permisos' },
      ]
    },
    {
      seccion: 'Bar',
      items: [
        { label: 'Pedidos del bar', route: '/recepcion/bar' },
      ]
    },
    {
      seccion: 'Catálogo',
      items: [
        { label: 'Planes', route: '/recepcion/planes' },
      ]
    },
  ];

  readonly menuAbierto = signal(this.esPantallaGrande());

  readonly tema = signal<Tema>(this.temaGuardado());

  alternarMenu(): void {
    this.menuAbierto.update(abierto => !abierto);
  }

  cerrarEnMovil(): void {
    if (!this.esPantallaGrande()) {
      this.menuAbierto.set(false);
    }
  }

  cambiarTema(tema: Tema): void {
    this.tema.set(tema);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('tema', tema);
    }
  }

  cerrarSesion() {
    this.auth.logout();
  }

  private temaGuardado(): Tema {
    return typeof localStorage !== 'undefined' && localStorage.getItem('tema') === 'claro'
      ? 'claro'
      : 'oscuro';
  }

  private esPantallaGrande(): boolean {
    return typeof window !== 'undefined' && window.innerWidth >= 1024;
  }
}