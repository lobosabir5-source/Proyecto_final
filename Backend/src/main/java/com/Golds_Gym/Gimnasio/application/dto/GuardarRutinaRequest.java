package com.Golds_Gym.Gimnasio.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class GuardarRutinaRequest {

    @NotNull
    private Long clienteId;

    @NotBlank
    @Size(max = 120)
    private String nombre;

    @NotBlank
    private String contenido;
}