package com.Golds_Gym.Gimnasio.application.service;

import java.util.regex.Pattern;

public final class ValidadorCredenciales {

    private static final String ESPECIALES = "@#$%!&*.,-";
    private static final Pattern GRAMATICA_CORREO =
            Pattern.compile("^[A-Za-z][A-Za-z0-9-]*@[A-Za-z0-9]+\\.[A-Za-z]+$");

    private ValidadorCredenciales() {
    }

    // ---------- API pública ----------

    public static void validarCorreo(String correo) {
        String error = errorCorreo(correo);
        if (error != null) {
            throw new IllegalArgumentException(error);
        }
    }

    public static void validarPassword(String password) {
        String error = errorPassword(password);
        if (error != null) {
            throw new IllegalArgumentException(error);
        }
    }

    public static boolean passwordCumple(String password) {
        return errorPassword(password) == null;
    }

    // ---------- Reglas ----------

    public static String errorCorreo(String correo) {
        if (correo == null || correo.isBlank()) {
            return "El correo es obligatorio";
        }
        if (correo.length() < 6 || correo.length() > 100) {
            return "El correo debe tener entre 6 y 100 caracteres";
        }
        if (!esLetra(correo.charAt(0))) {
            return "El correo debe comenzar con una letra";
        }
        if (correo.chars().filter(c -> c == '@').count() != 1) {
            return "El correo debe contener un solo @";
        }
        if (correo.chars().filter(c -> c == '.').count() != 1) {
            return "El correo debe contener un solo punto";
        }
        if (!GRAMATICA_CORREO.matcher(correo).matches()) {
            return "El correo debe tener el formato usuario@dominio.extension "
                    + "(usuario: letras, números o '-'; dominio: letras o números; extensión: solo letras)";
        }
        return null;
    }

    public static String errorPassword(String password) {
        if (password == null || password.isEmpty()) {
            return "La contraseña es obligatoria";
        }
        if (password.length() < 8 || password.length() > 32) {
            return "La contraseña debe tener entre 8 y 32 caracteres";
        }
        if (!esLetra(password.charAt(0))) {
            return "La contraseña debe comenzar con una letra";
        }

        boolean mayuscula = false, minuscula = false, numero = false, especial = false;
        for (char c : password.toCharArray()) {
            if (c >= 'A' && c <= 'Z') {
                mayuscula = true;
            } else if (c >= 'a' && c <= 'z') {
                minuscula = true;
            } else if (c >= '0' && c <= '9') {
                numero = true;
            } else if (ESPECIALES.indexOf(c) >= 0) {
                especial = true;
            } else {
                return "La contraseña contiene caracteres no permitidos. Solo se aceptan letras (A-Z), "
                        + "números y los símbolos " + ESPECIALES;
            }
        }
        if (!mayuscula) return "La contraseña debe incluir al menos una mayúscula";
        if (!minuscula) return "La contraseña debe incluir al menos una minúscula";
        if (!numero)    return "La contraseña debe incluir al menos un número";
        if (!especial)  return "La contraseña debe incluir al menos un carácter especial (" + ESPECIALES + ")";
        return null;
    }

    private static boolean esLetra(char c) {
        return (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z');
    }
}