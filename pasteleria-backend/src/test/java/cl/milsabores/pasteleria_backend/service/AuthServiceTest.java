package cl.milsabores.pasteleria_backend.service;

import cl.milsabores.pasteleria_backend.dto.AuthResponse;
import cl.milsabores.pasteleria_backend.dto.LoginRequest;
import cl.milsabores.pasteleria_backend.dto.RegistroRequest;
import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import cl.milsabores.pasteleria_backend.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    private RegistroRequest registroRequest;
    private LoginRequest loginRequest;
    private Usuario usuario;

    @BeforeEach
    void setUp() {
        registroRequest = new RegistroRequest();
        registroRequest.setNombre("Juan Perez");
        registroRequest.setEmail("juan@correo.cl");
        registroRequest.setPassword("password123");

        loginRequest = new LoginRequest();
        loginRequest.setEmail("juan@correo.cl");
        loginRequest.setPassword("password123");

        usuario = Usuario.builder()
                .id(1L)
                .nombre("Juan Perez")
                .email("juan@correo.cl")
                .password("encodedPassword")
                .rol("CLIENTE")
                .activo(true)
                .build();
    }

    @Test
    void registrar_UsuarioNuevo_DebeRegistrarExitosamente() {
        when(usuarioRepository.existsByEmail("juan@correo.cl")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(usuarioRepository.save(any(Usuario.class))).thenReturn(usuario);
        when(jwtService.generarToken(usuario)).thenReturn("jwt-token-prueba");

        AuthResponse response = authService.registrar(registroRequest);

        assertNotNull(response);
        assertEquals("jwt-token-prueba", response.getToken());
        assertEquals("juan@correo.cl", response.getEmail());
        assertEquals("CLIENTE", response.getRol());
        assertEquals("Cuenta creada correctamente.", response.getMensaje());

        verify(usuarioRepository, times(1)).save(any(Usuario.class));
    }

    @Test
    void registrar_EmailDuplicado_DebeLanzarConflict() {
        when(usuarioRepository.existsByEmail("juan@correo.cl")).thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authService.registrar(registroRequest)
        );

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        assertTrue(exception.getReason().contains("Ya existe una cuenta"));
        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    @Test
    void iniciarSesion_CredencialesValidas_DebeRetornarToken() {
        when(usuarioRepository.findByEmail("juan@correo.cl")).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);
        when(jwtService.generarToken(usuario)).thenReturn("jwt-token-prueba");

        AuthResponse response = authService.iniciarSesion(loginRequest);

        assertNotNull(response);
        assertEquals("jwt-token-prueba", response.getToken());
        assertEquals("Inicio de sesión correcto.", response.getMensaje());
    }

    @Test
    void iniciarSesion_EmailNoExiste_DebeLanzarUnauthorized() {
        when(usuarioRepository.findByEmail("juan@correo.cl")).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authService.iniciarSesion(loginRequest)
        );

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }

    @Test
    void iniciarSesion_PasswordErronea_DebeLanzarUnauthorized() {
        when(usuarioRepository.findByEmail("juan@correo.cl")).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(false);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authService.iniciarSesion(loginRequest)
        );

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }

    @Test
    void iniciarSesion_UsuarioDesactivado_DebeLanzarForbidden() {
        usuario.setActivo(false);
        when(usuarioRepository.findByEmail("juan@correo.cl")).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authService.iniciarSesion(loginRequest)
        );

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verify(jwtService, never()).generarToken(any());
    }
}
