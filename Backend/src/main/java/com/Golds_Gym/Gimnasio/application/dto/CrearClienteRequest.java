package com.Golds_Gym.Gimnasio.application.dto;

import lombok.Getter;
import lombok.Setter;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Getter
@Setter
public class CrearClienteRequest {
    @NotBlank(message = "El usuario es obligatorio")
    @Size(max = 80, message = "El usuario no puede superar 80 caracteres")
    private String usuario;
    // Reglas de contraseña y correo: ValidadorCredenciales
    @NotBlank(message = "La contraseña es obligatoria")
    @Size(max = 100, message = "La contraseña es demasiado larga")
    private String password;
    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 120, message = "El nombre no puede superar 120 caracteres")
    private String nombre;
    @NotBlank(message = "El correo es obligatorio")
    private String correo;
    @NotBlank(message = "El teléfono es obligatorio")
    @Pattern(regexp = "^[+0-9 ()-]{7,30}$", message = "El teléfono no tiene un formato válido")
    private String telefono;
    @NotNull(message = "La fecha de nacimiento es obligatoria")
    @Past(message = "La fecha de nacimiento debe ser anterior a hoy")
    @FechaNacimientoValida
    private LocalDate fechaNacimiento;

    public CrearClienteRequest() { }

    public void setUsuario(String usuario) { this.usuario = usuario == null ? null : usuario.trim(); }

    public void setNombre(String nombre) { this.nombre = nombre == null ? null : nombre.trim(); }

    public void setCorreo(String correo) { this.correo = correo == null ? null : correo.trim().toLowerCase(); }

    public void setTelefono(String telefono) { this.telefono = telefono == null ? null : telefono.trim(); }
}