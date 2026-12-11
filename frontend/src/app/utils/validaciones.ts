import { hoyIso, sumarDias } from './semana';

export const FECHA_NAC_MIN = '1900-01-01';
export const REGEX_CELULAR_BO = /^[567]\d{7}$/;

/** Deja solo dígitos y corta a 8 (celular de Bolivia). */
export const soloCelular = (v: string): string => (v ?? '').replace(/\D/g, '').slice(0, 8);

export const DIAS_ANTICIPACION = 2;
export const fechaMinEvento = (): string => sumarDias(hoyIso(), DIAS_ANTICIPACION);
export const fechaMaxEvento = (): string => `${new Date().getFullYear()}-12-31`;