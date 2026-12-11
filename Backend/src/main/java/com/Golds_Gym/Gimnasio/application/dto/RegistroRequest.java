package com.Golds_Gym.Gimnasio.application.dto;

import lombok.Getter;
import lombok.Setter;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Getter
@Setter
public class RegistroRequest {

	@NotBlank(message = "El usuario es obligatorio")
	@Size(max = 80, message = "El usuario no puede superar 80 caracteres")
	private String usuario;
	// Reglas de contraseña y correo: ValidadorCredenciales (se aplican en AuthService)
	@NotBlank(message = "La contraseña es obligatoria")
	private String password;
	@NotBlank(message = "El nombre es obligatorio")
	@Size(max = 120, message = "El nombre no puede superar 120 caracteres")
	@Pattern(regexp = "^[\\p{L}][\\p{L} .'-]{1,119}$", message = "El nombre solo puede contener letras, espacios y guiones")
	private String nombre;
	@NotBlank(message = "El correo es obligatorio")
	private String correo;
	@NotBlank(message = "El teléfono es obligatorio")
	@Pattern(regexp = "^[567][0-9]{7}$", message = "Ingresa solo los 8 dígitos de un celular boliviano que empiece con 5, 6 o 7")
	private String telefono;
	@NotNull(message = "La fecha de nacimiento es obligatoria")
	@Past(message = "La fecha de nacimiento debe ser anterior a hoy")
	@FechaNacimientoValida
	private LocalDate fechaNacimiento;
	@NotNull(message = "Elige un plan de membresía")
	@Positive(message = "El plan no es válido")
	private Long planId;

	public RegistroRequest() {
	}

	public void setUsuario(String usuario) { this.usuario = usuario == null ? null : usuario.trim(); }

	public void setNombre(String nombre) { this.nombre = nombre == null ? null : nombre.trim(); }

	public void setCorreo(String correo) { this.correo = correo == null ? null : correo.trim().toLowerCase(); }

	public void setTelefono(String telefono) { this.telefono = telefono == null ? null : telefono.trim(); }
}