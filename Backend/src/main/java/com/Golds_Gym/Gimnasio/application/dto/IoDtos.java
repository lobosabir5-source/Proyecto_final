package com.Golds_Gym.Gimnasio.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/** DTOs del panel de Investigación Operativa (recomendaciones automáticas). */
public final class IoDtos {
    private IoDtos() {}

    public record Recomendacion(
            String id,
            String modulo,      // INVENTARIO_BAR | INVENTARIO_INSUMOS | RECEPCION
            String severidad,   // ALTA | MEDIA | BAJA | INFO
            String titulo,
            String detalle,
            String accion,
            Map<String, Object> datos) {}

    public record InformeIa(LocalDateTime generadoEn, String origen, String resumen) {}

    public record Panel(
            LocalDateTime generadoEn,
            int ventanaDiasInventario,
            int ventanaDiasColas,
            List<String> supuestos,
            Map<String, Long> resumen,
            List<Recomendacion> recomendaciones,
            InformeIa informeIa) {}

    public record GuardarInformeRequest(
            @NotBlank(message = "El resumen es obligatorio")
            @Size(max = 6000, message = "El resumen no puede superar 6000 caracteres")
            String resumen) {}
}