package cl.milsabores.pasteleria_backend.service;

import cl.milsabores.pasteleria_backend.dto.ActualizarUsuarioRequest;
import cl.milsabores.pasteleria_backend.dto.CrearUsuarioRequest;
import cl.milsabores.pasteleria_backend.dto.UsuarioResponse;
import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private static final Set<String> ROLES_CREACION_ADMIN = Set.of("ADMIN", "VENDEDOR");
    private static final Set<String> ROLES_SISTEMA = Set.of("ADMIN", "VENDEDOR", "CLIENTE");
    private static final Pattern PASSWORD_FUERTE_PATTERN =
            Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s])[^\\s]{8,100}$");

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listarUsuarios() {
        return usuarioRepository.findAllByOrderByIdDesc()
                .stream()
                .map(UsuarioResponse::desdeEntidad)
                .toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtenerUsuarioPorId(Long id) {
        Usuario usuario = buscarUsuarioOError(id);
        return UsuarioResponse.desdeEntidad(usuario);
    }

    @Transactional
    public UsuarioResponse crearUsuario(CrearUsuarioRequest request) {
        String nombre = limpiarObligatorio(request.getNombre(), "El nombre es obligatorio");
        String apellido = limpiarObligatorio(request.getApellido(), "El apellido es obligatorio");
        String email = normalizarEmail(request.getEmail());
        String rol = normalizarRol(request.getRol(), ROLES_CREACION_ADMIN,
                "Solo se permite registrar usuarios con rol ADMIN o VENDEDOR.");

        validarPasswordYConfirmacion(request.getPassword(), request.getConfirmarPassword());

        if (usuarioRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ya existe una cuenta con ese correo electrónico."
            );
        }

        Usuario nuevoUsuario = Usuario.builder()
                .nombre(nombre)
                .apellido(apellido)
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .rol(rol)
                .activo(true)
                .fechaRegistro(LocalDateTime.now())
                .build();

        Usuario guardado = usuarioRepository.save(nuevoUsuario);
        return UsuarioResponse.desdeEntidad(guardado);
    }

    @Transactional
    public UsuarioResponse actualizarUsuario(Long id, ActualizarUsuarioRequest request, String emailAdminActual) {
        Usuario usuario = buscarUsuarioOError(id);

        String nombre = limpiarObligatorio(request.getNombre(), "El nombre es obligatorio");
        String apellido = request.getApellido() != null ? request.getApellido().trim() : "";
        if (apellido.isEmpty() && !"CLIENTE".equalsIgnoreCase(request.getRol())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El apellido es obligatorio");
        }

        String email = normalizarEmail(request.getEmail());
        String rolNuevo = normalizarRol(request.getRol(), ROLES_SISTEMA,
                "Rol no admitido. Los roles válidos son ADMIN, VENDEDOR o CLIENTE.");

        if (usuarioRepository.existsByEmailAndIdNot(email, id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ya existe una cuenta con ese correo electrónico."
            );
        }

        if ("ADMIN".equalsIgnoreCase(usuario.getRol())
                && !"ADMIN".equalsIgnoreCase(rolNuevo)
                && usuario.estaActivo()) {
            long adminsActivos = usuarioRepository.contarActivosPorRol("ADMIN");
            if (adminsActivos <= 1) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "No puedes cambiar el rol del único administrador activo del sistema."
                );
            }
        }

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            validarPasswordYConfirmacion(request.getPassword(), request.getConfirmarPassword());
            usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        usuario.setNombre(nombre);
        usuario.setApellido(apellido);
        usuario.setEmail(email);
        usuario.setRol(rolNuevo);

        Usuario actualizado = usuarioRepository.save(usuario);
        return UsuarioResponse.desdeEntidad(actualizado);
    }

    @Transactional
    public UsuarioResponse cambiarEstadoUsuario(Long id, Boolean activo, String emailAdminActual) {
        if (activo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El estado activo es obligatorio.");
        }

        Usuario usuario = buscarUsuarioOError(id);

        if (Boolean.FALSE.equals(activo)
                && "ADMIN".equalsIgnoreCase(usuario.getRol())
                && usuario.estaActivo()) {
            long adminsActivos = usuarioRepository.contarActivosPorRol("ADMIN");
            if (adminsActivos <= 1) {
                boolean esMismoUsuario = emailAdminActual != null
                        && emailAdminActual.equalsIgnoreCase(usuario.getEmail());
                String mensaje = esMismoUsuario
                        ? "No puedes desactivar tu propia cuenta porque dejarías el sistema sin administradores activos."
                        : "No se puede desactivar al único administrador activo del sistema.";
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, mensaje);
            }
        }

        usuario.setActivo(activo);
        Usuario actualizado = usuarioRepository.save(usuario);
        return UsuarioResponse.desdeEntidad(actualizado);
    }

    private Usuario buscarUsuarioOError(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado con ID: " + id
                ));
    }

    private String limpiarObligatorio(String valor, String mensajeError) {
        if (valor == null || valor.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, mensajeError);
        }
        return valor.trim();
    }

    private String normalizarEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El correo electrónico es obligatorio.");
        }
        return email.trim().toLowerCase();
    }

    private String normalizarRol(String rol, Set<String> permitidos, String mensajeError) {
        if (rol == null || rol.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El rol es obligatorio.");
        }
        String rolNormalizado = rol.trim().toUpperCase();
        if (!permitidos.contains(rolNormalizado)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, mensajeError);
        }
        return rolNormalizado;
    }

    private void validarPasswordYConfirmacion(String password, String confirmarPassword) {
        if (password == null || password.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña es obligatoria.");
        }
        if (!PASSWORD_FUERTE_PATTERN.matcher(password).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La contraseña debe tener al menos 8 caracteres e incluir mayúscula, minúscula, número y carácter especial."
            );
        }
        if (confirmarPassword == null || !password.equals(confirmarPassword)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Las contraseñas no coinciden.");
        }
    }
}
