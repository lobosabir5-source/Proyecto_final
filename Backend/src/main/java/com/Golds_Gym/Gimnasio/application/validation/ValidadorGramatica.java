
package com.Golds_Gym.Gimnasio.application.validation;

import java.util.regex.Pattern;

public class ValidadorGramatica {

    private static final String GRAMATICA =
            "^ASISTENCIA CLI-[0-9]{4} (ENTRADA|SALIDA)$";

    public static boolean validar(String instruccion) {
        return Pattern.matches(GRAMATICA, instruccion);
    }
}