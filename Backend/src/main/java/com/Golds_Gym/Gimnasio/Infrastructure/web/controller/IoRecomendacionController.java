package com.Golds_Gym.Gimnasio.Infrastructure.web.controller;

import com.Golds_Gym.Gimnasio.application.dto.IoDtos.GuardarInformeRequest;
import com.Golds_Gym.Gimnasio.application.dto.IoDtos.InformeIa;
import com.Golds_Gym.Gimnasio.application.dto.IoDtos.Panel;
import com.Golds_Gym.Gimnasio.application.service.IoRecomendacionService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/**
 * Protegido por SecurityConfig: /api/admin/** exige JWT con rol ADMIN.
 * Lo consumen el dashboard del admin y el flujo programado de n8n.
 */
@RestController
@RequestMapping("/api/admin/io")
public class IoRecomendacionController {
    private static final Logger LOG = LoggerFactory.getLogger(IoRecomendacionController.class);
    private final IoRecomendacionService servicio;

    public IoRecomendacionController(IoRecomendacionService servicio) {
        this.servicio = servicio;
    }

    /** Recomendaciones calculadas con datos reales (EOQ, punto de reorden, colas). Solo lectura. */
    @GetMapping("/recomendaciones")
    public Panel recomendaciones() {
        return servicio.panel();
    }

    /** n8n guarda aquí el resumen redactado por la IA. No modifica stock ni turnos. */
    @PostMapping("/informe-ia")
    public InformeIa guardarInforme(@Valid @RequestBody GuardarInformeRequest solicitud, Authentication auth) {
        LOG.info("AUDITORIA usuario={} accion=GUARDAR_INFORME_IO", auth.getName());
        return servicio.guardarInforme(solicitud.resumen(), "n8n");
    }
}