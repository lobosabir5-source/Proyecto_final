export type SeveridadIo = 'ALTA' | 'MEDIA' | 'BAJA' | 'INFO';
export type ModuloIo = 'INVENTARIO_BAR' | 'INVENTARIO_INSUMOS' | 'RECEPCION';

export interface RecomendacionIo {
  id: string;
  modulo: ModuloIo;
  severidad: SeveridadIo;
  titulo: string;
  detalle: string;
  accion: string;
  datos: Record<string, string | number>;
}

export interface InformeIa {
  generadoEn: string;
  origen: string;
  resumen: string;
}

export interface PanelIo {
  generadoEn: string;
  ventanaDiasInventario: number;
  ventanaDiasColas: number;
  supuestos: string[];
  resumen: Record<SeveridadIo, number>;
  recomendaciones: RecomendacionIo[];
  informeIa: InformeIa | null;
}