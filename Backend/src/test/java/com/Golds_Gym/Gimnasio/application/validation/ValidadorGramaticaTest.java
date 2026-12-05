
package com.Golds_Gym.Gimnasio.application.validation;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ValidadorGramaticaTest {

    @Test
    void probarInstruccionesValidas() {

        assertTrue(ValidadorGramatica.validar(
                "ASISTENCIA CLI-0001 ENTRADA"));

        assertTrue(ValidadorGramatica.validar(
                "ASISTENCIA CLI-0020 SALIDA"));
    }

    @Test
    void probarInstruccionesInvalidas() {

        assertFalse(ValidadorGramatica.validar(
                "ASISTENCIA CLI-25 ENTRADA"));

        assertFalse(ValidadorGramatica.validar(
                "ASISTENCIA CLI-0003 PAGAR"));

        assertFalse(ValidadorGramatica.validar(
                "CLI-0001 ENTRADA"));
    }
}