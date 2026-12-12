package com.Golds_Gym.Gimnasio.application.dto;

import com.Golds_Gym.Gimnasio.domain.model.Rol;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CrearUsuarioRequest(
		@NotBlank(message = "El usuario es obligatorio")
		@Size(max = 80, message = "El usuario no puede superar 80 caracteres")
		String usuario,
		@NotBlank(message = "La contraseña es obligatoria")
		@Size(max = 100, message = "La contraseña es demasiado larga")
		String password,
		@NotNull(message = "El rol es obligatorio")
		Rol rol,
		@NotBlank(message = "El nombre es obligatorio")
		@Size(max = 120, message = "El nombre no puede superar 120 caracteres")
		@Pattern(regexp = "^[\\p{L}][\\p{L} .'-]{1,119}$", message = "El nombre solo puede contener letras, espacios y guiones")
		String nombre,
		@NotBlank(message = "El correo es obligatorio")
		String correo,
		@NotBlank(message = "El teléfono es obligatorio")
		@Pattern(regexp = "^[567][0-9]{7}$", message = "Ingresa solo los 8 dígitos de un celular boliviano que empiece con 5, 6 o 7")
		String telefono,
		@NotNull(message = "La fecha de nacimiento es obligatoria")
		@Past(message = "La fecha de nacimiento debe ser anterior a hoy")
		@FechaNacimientoValida
		LocalDate fechaNacimiento) {

	public CrearUsuarioRequest {
		usuario = usuario == null ? null : usuario.trim();
		nombre = nombre == null ? null : nombre.trim();
		correo = correo == null ? null : correo.trim().toLowerCase();
		telefono = telefono == null ? null : telefono.trim();
	}
}