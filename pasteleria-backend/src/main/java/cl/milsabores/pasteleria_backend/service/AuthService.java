
package cl.milsabores.pasteleria_backend.service;

import cl.milsabores.pasteleria_backend.dto.AuthResponse;
import cl.milsabores.pasteleria_backend.dto.LoginRequest;
import cl.milsabores.pasteleria_backend.dto.RegistroRequest;
import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import cl.milsabores.pasteleria_backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse registrar(RegistroRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (usuarioRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ya existe una cuenta con ese correo electrónico."
            );
        }

        Usuario usuario = Usuario.builder()
                .nombre(request.getNombre().trim())
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .rol("CLIENTE")
                .activo(true)
                .build();

        usuario = usuarioRepository.save(usuario);

        String token = jwtService.generarToken(usuario);

        return new AuthResponse(
                token,
                usuario.getId(),
                usuario.getNombreCompleto(),
                usuario.getEmail(),
                usuario.getRol(),
                "Cuenta creada correctamente."
        );
    }

    public AuthResponse iniciarSesion(LoginRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Correo electrónico o contraseña incorrectos."
                ));

        if (!passwordEncoder.matches(
                request.getPassword(),
                usuario.getPassword()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Correo electrónico o contraseña incorrectos."
            );
        }

        if (!usuario.estaActivo()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tu cuenta se encuentra desactivada. Contacta al administrador."
            );
        }

        String token = jwtService.generarToken(usuario);

        return new AuthResponse(
                token,
                usuario.getId(),
                usuario.getNombreCompleto(),
                usuario.getEmail(),
                usuario.getRol(),
                "Inicio de sesión correcto."
        );
    }
}
