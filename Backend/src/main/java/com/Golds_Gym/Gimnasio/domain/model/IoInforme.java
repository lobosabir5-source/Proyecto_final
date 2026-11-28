package com.Golds_Gym.Gimnasio.domain.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Resumen narrativo generado por n8n/IA sobre las recomendaciones de IO. */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "io_informes")
public class IoInforme {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 30)
    private String origen;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String resumen;

    @Column(nullable = false, updatable = false)
    private LocalDateTime generadoEn;

    @PrePersist
    void crearFecha() {
        if (generadoEn == null) generadoEn = LocalDateTime.now();
    }
}