package com.Golds_Gym.Gimnasio.application.dto;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.time.LocalDate;

@Documented
@Constraint(validatedBy = FechaNacimientoValida.Validador.class)
@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
public @interface FechaNacimientoValida {

    String message() default "La fecha de nacimiento no es válida desde 1900 hasta hoy";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};

    class Validador implements ConstraintValidator<FechaNacimientoValida, LocalDate> {
        private static final LocalDate MINIMA = LocalDate.of(1900, 1, 1);

        @Override
        public boolean isValid(LocalDate valor, ConstraintValidatorContext contexto) {
            // null lo controla @NotNull; "anterior a hoy" lo controla @Past
            return valor == null || !valor.isBefore(MINIMA);
        }
    }
}