import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { PanelIo } from '../models/io-recomendaciones.models';

@Injectable({ providedIn: 'root' })
export class IoRecomendacionesService {
  private readonly http = inject(HttpClient);

  panel(): Observable<PanelIo> {
    return this.http.get<PanelIo>(`${API_URL}/admin/io/recomendaciones`);
  }
}