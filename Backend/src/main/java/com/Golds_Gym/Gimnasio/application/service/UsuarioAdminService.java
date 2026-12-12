package com.Golds_Gym.Gimnasio.application.service;

import com.Golds_Gym.Gimnasio.application.dto.ActualizarUsuarioRequest;
import com.Golds_Gym.Gimnasio.application.dto.CrearUsuarioRequest;
import com.Golds_Gym.Gimnasio.application.dto.UsuarioAdminRespuesta;
import com.Golds_Gym.Gimnasio.domain.model.Rol;
import com.Golds_Gym.Gimnasio.domain.model.Usuario;
import com.Golds_Gym.Gimnasio.domain.repository.ClienteRepository;
import com.Golds_Gym.Gimnasio.domain.repository.UsuarioRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UsuarioAdminService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final ClienteRepository clienteRepository;

    public UsuarioAdminService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
                               ClienteRepository clienteRepository) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.clienteRepository = clienteRepository;
    }

    @Transactional(readOnly = true)
    public Page<UsuarioAdminRespuesta> listar(Pageable pageable) {
        return usuarioRepository.findAllByOrderByUsuarioAsc(pageable).map(this::convertir);
    }

    @Transactional
    public Usuario crearPersonal(CrearUsuarioRequest request) {
        if (request.rol() == Rol.CLIENTE) {
            throw new IllegalArgumentException("Los clientes se crean desde la sección de clientes");
        }
        ValidadorCredenciales.validarCorreo(request.correo());
        ValidadorCredenciales.validarPassword(request.password());

        if (usuarioRepository.existsByUsuarioIgnoreCase(request.usuario())) {
            throw new IllegalArgumentException("Ese nombre de usuario ya está en uso");
        }
        if (usuarioRepository.existsByCorreo(request.correo())
                || clienteRepository.existsByCorreo(request.correo())) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }
        if (usuarioRepository.existsByTelefono(request.telefono())
                || clienteRepository.existsByTelefono(request.telefono())) {
            throw new IllegalArgumentException("El celular ya está registrado");
        }

        Usuario usuario = new Usuario(request.usuario(), passwordEncoder.encode(request.password()), request.rol());
        usuario.setNombre(request.nombre());
        usuario.setCorreo(request.correo());
        usuario.setTelefono(request.telefono());
        usuario.setFechaNacimiento(request.fechaNacimiento());
        return usuarioRepository.save(usuario);
    }

    @Transactional
    public UsuarioAdminRespuesta cambiarEstado(Long id, boolean activo, Long administradorId) {
        Usuario usuario = buscar(id);
        if (id.equals(administradorId) && !activo) {
            throw new IllegalArgumentException("No puedes desactivar tu propia cuenta");
        }
        usuario.setActivo(activo);
        return convertir(usuario);
    }

    @Transactional
    public UsuarioAdminRespuesta actualizar(Long id, ActualizarUsuarioRequest request, Long administradorId) {
        Usuario usuario = buscar(id);
        boolean esPropia = id.equals(administradorId);

        if (usuario.getRol() == Rol.CLIENTE) {
            throw new IllegalArgumentException("Los clientes no se editan desde aquí");
        }
        if (request.rol() == Rol.CLIENTE) {
            throw new IllegalArgumentException("Un usuario del personal no puede pasar a ser cliente");
        }
        if (esPropia && request.rol() != usuario.getRol()) {
            throw new IllegalArgumentException("No puedes cambiar tu propio rol");
        }
        if (esPropia && !usuario.getUsuario().equals(request.usuario())) {
            // el token JWT usa el nombre de usuario; cambiarlo cerraría tu sesión
            throw new IllegalArgumentException("No puedes cambiar tu propio nombre de usuario");
        }
        if (!usuario.getUsuario().equals(request.usuario())
                && usuarioRepository.existsByUsuarioIgnoreCase(request.usuario())) {
            throw new IllegalArgumentException("Ese nombre de usuario ya está en uso");
        }
        if (request.password() != null) {
            ValidadorCredenciales.validarPassword(request.password());
        }

        usuario.setUsuario(request.usuario());
        usuario.setRol(request.rol());
        if (request.password() != null) {
            usuario.setPassword(passwordEncoder.encode(request.password()));
        }
        return convertir(usuario);
    }

    private Usuario buscar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }

    private UsuarioAdminRespuesta convertir(Usuario usuario) {
        return new UsuarioAdminRespuesta(usuario.getId(), usuario.getUsuario(), usuario.getRol(), usuario.isActivo());
    }
}