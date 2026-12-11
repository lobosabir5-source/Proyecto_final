import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icon, NombreIcono } from '../../shared/ui/icon/icon';
import { AuthService } from '../../services/auth.service';

interface ItemMenu {
  ruta: string;
  etiqueta: string;
  icono: NombreIcono;
}

type Tema = 'oscuro' | 'claro';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css'
})
export class AdminLayout {
  readonly authService = inject(AuthService);

  readonly menu: ItemMenu[] = [
    { ruta: '/admin/dashboard', etiqueta: 'Dashboard', icono: 'dashboard' },
    { ruta: '/admin/usuarios', etiqueta: 'Usuarios', icono: 'users' },
    { ruta: '/admin/clientes', etiqueta: 'Clientes', icono: 'users' },
    { ruta: '/admin/personal', etiqueta: 'Personal', icono: 'users' },
    { ruta: '/admin/asistencia-personal', etiqueta: 'Asistencia del personal', icono: 'users' },
    { ruta: '/admin/membresias', etiqueta: 'Membresías', icono: 'tag' },
    { ruta: '/admin/planes', etiqueta: 'Planes', icono: 'tag' },
    { ruta: '/admin/promociones', etiqueta: 'Promociones', icono: 'percent' },
    { ruta: '/admin/inventario', etiqueta: 'Inventario general', icono: 'tag' },
    { ruta: '/admin/equipos', etiqueta: 'Equipos', icono: 'tag' },
    { ruta: '/admin/mantenimiento', etiqueta: 'Mantenimiento', icono: 'tag' },
    { ruta: '/admin/aerobicos', etiqueta: 'Aeróbicos', icono: 'tag' },
    { ruta: '/admin/categorias-bar', etiqueta: 'Categorías del bar', icono: 'tag' },
    { ruta: '/admin/productos-bar', etiqueta: 'Productos del bar', icono: 'tag' },
    { ruta: '/admin/pedidos-bar', etiqueta: 'Pedidos del bar', icono: 'tag' },
    { ruta: '/admin/pagos', etiqueta: 'Pagos', icono: 'tag' },
    { ruta: '/admin/caja', etiqueta: 'Caja', icono: 'tag' },
    { ruta: '/admin/investigacion', etiqueta: 'Investigación Operativa', icono: 'dashboard' },
    { ruta: '/admin/herramientas', etiqueta: 'Reportes y respaldos', icono: 'dashboard' },
    { ruta: '/admin/configuracion', etiqueta: 'Configuración', icono: 'dashboard' },
  ];

  readonly menuAbierto = signal(this.esPantallaGrande());

  readonly tema = signal<Tema>(this.temaGuardado());

  readonly inicial = computed(() =>
    (this.authService.nombreVisible() || '?').charAt(0).toUpperCase()
  );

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

  cerrarSesion(): void {
    this.authService.logout();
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