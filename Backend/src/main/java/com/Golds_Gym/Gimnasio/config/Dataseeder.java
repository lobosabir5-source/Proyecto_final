package com.Golds_Gym.Gimnasio.config;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.Golds_Gym.Gimnasio.application.service.AuthService;
import com.Golds_Gym.Gimnasio.application.service.ValidadorCredenciales;
import com.Golds_Gym.Gimnasio.domain.model.Cliente;
import com.Golds_Gym.Gimnasio.domain.model.Plan;
import com.Golds_Gym.Gimnasio.domain.model.Rol;
import com.Golds_Gym.Gimnasio.domain.repository.ClienteRepository;
import com.Golds_Gym.Gimnasio.domain.repository.PlanRepository;
import com.Golds_Gym.Gimnasio.domain.repository.UsuarioRepository;

@Configuration
public class Dataseeder {

    private static final Logger log = LoggerFactory.getLogger(Dataseeder.class);

    @Bean
    public CommandLineRunner sembrarUsuarios(AuthService authService, UsuarioRepository usuarioRepository,
                                             PasswordEncoder passwordEncoder) {
        return args -> {
            crearOActualizar(authService, usuarioRepository, passwordEncoder, "admin", "Admin@1234", Rol.ADMIN);
            crearOActualizar(authService, usuarioRepository, passwordEncoder, "recepcionista", "Recep@1234", Rol.RECEPCIONISTA);
        };
    }

    @Bean
    public CommandLineRunner sembrarCliente(AuthService authService,
                                            UsuarioRepository usuarioRepository,
                                            ClienteRepository clienteRepository,
                                            PasswordEncoder passwordEncoder) {
        return args -> {
            var usuario = usuarioRepository.findByUsuario("cliente")
                    .orElseGet(() -> authService.crearCuentaCliente("cliente", "Cliente@1234"));
            // Deja la contraseña de prueba actualizada aunque el usuario ya existiera
            usuario.setPassword(passwordEncoder.encode("Cliente@1234"));
            usuarioRepository.save(usuario);

            // Si el usuario ya existía pero sin perfil de cliente (no cuenta en el dashboard), se completa
            if (clienteRepository.findByUsuarioId(usuario.getId()).isPresent()) {
                log.info("El cliente de prueba ya tiene perfil, no se crea de nuevo");
                return;
            }
            clienteRepository.save(new Cliente(
                    usuario,
                    "Cliente de Prueba",
                    "cliente@prueba.com",
                    "70000000",
                    LocalDate.of(2000, 1, 1)));
            log.info("Cliente de prueba creado");
        };
    }

    @Bean
    public CommandLineRunner sembrarPlanes(PlanRepository planRepository) {
        return args -> {
            if (planRepository.count() > 0) {
                return;
            }
            String horarioCompleto = "Lun-Vie 7:00-22:00 · Sáb 8:00-21:00 · Dom 8:00-13:00";

            planRepository.save(plan("Plan Mañanero", 185, "Acceso de 7:00 AM a 12:00 PM", false, 1, "/planes/mananero.jpg",
                    "Entrena todos los días", "De lunes a domingo", "Incluye todos los servicios"));
            planRepository.save(plan("Plan Ejecutivo", 170, horarioCompleto, false, 2, "/planes/ejecutivo.jpg",
                    "Entrena 3 veces por semana", "Escoge los días de entrenamiento", "Incluye todos los servicios"));
            planRepository.save(plan("Plan Normal", 250, horarioCompleto, true, 3, "/planes/normal.jpg",
                    "Entrena todos los días", "Quédate el tiempo que desees", "Incluye todos los servicios"));
            planRepository.save(plan("Plan Adulto Mayor", 120, "Yoga, Oxígeno, Folklore y Baile Terapia", false, 4, "/planes/adulto-mayor.jpg",
                    "Yoga: Martes 08:00 / Miércoles 17:00",
                    "Oxígeno: Martes y Jueves 16:00",
                    "Folklore: Martes, Jueves 19:00 / Viernes 18:00",
                    "Baile terapia: Lunes, Miércoles, Viernes 16:00"));
            log.info("Planes iniciales creados");
        };
    }

    private Plan plan(String nombre, int precio, String horario, boolean destacado, int orden,
                      String imagen, String... beneficios) {
        Plan plan = new Plan(nombre, null, 30, BigDecimal.valueOf(precio)); // 30 días = 1 mes
        plan.setHorario(horario);
        plan.setBeneficios(String.join("\n", beneficios)); // une los beneficios con saltos de línea
        plan.setDestacado(destacado);
        plan.setOrden(orden);
        plan.setImagenUrl(imagen);
        return plan;
    }

    private void crearOActualizar(AuthService authService, UsuarioRepository usuarioRepository,
                                  PasswordEncoder passwordEncoder,
                                  String usuario, String password, Rol rol) {
        var existente = usuarioRepository.findByUsuario(usuario);
        if (existente.isEmpty()) {
            authService.crearUsuario(usuario, password, rol);
            log.info("Usuario '{}' creado con rol {}", usuario, rol);
        } else {
            ValidadorCredenciales.validarPassword(password);
            var u = existente.get();
            u.setPassword(passwordEncoder.encode(password));
            u.setActivo(true);
            usuarioRepository.save(u);
            log.info("Usuario '{}' ya existía: contraseña restablecida", usuario);
        }
    }
}