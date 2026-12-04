package cl.milsabores.pasteleria_backend.service;

import cl.milsabores.pasteleria_backend.dto.ActualizarUsuarioRequest;
import cl.milsabores.pasteleria_backend.dto.CrearUsuarioRequest;
import cl.milsabores.pasteleria_backend.dto.UsuarioResponse;
import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UsuarioService usuarioService;

    private CrearUsuarioRequest crearRequest;
    private Usuario adminActivo;
    private Usuario vendedorActivo;

    @BeforeEach
    void setUp() {
        crearRequest = new CrearUsuarioRequest();
        crearRequest.setNombre("Camila");
        crearRequest.setApellido("Rojas");
        crearRequest.setEmail("camila@pasteleria.cl");
        crearRequest.setPassword("Segura123!");
        crearRequest.setConfirmarPassword("Segura123!");
        crearRequest.setRol("VENDEDOR");

        adminActivo = Usuario.builder()
                .id(1L)
                .nombre("Admin")
                .apellido("Principal")
                .email("admin@pasteleria.cl")
                .password("$2a$10$hash")
                .rol("ADMIN")
                .activo(true)
                .fechaRegistro(LocalDateTime.now())
                .build();

        vendedorActivo = Usuario.builder()
                .id(2L)
                .nombre("Camila")
                .apellido("Rojas")
                .email("camila@pasteleria.cl")
                .password("$2a$10$hashVendedor")
                .rol("VENDEDOR")
                .activo(true)
                .fechaRegistro(LocalDateTime.now())
                .build();
    }

    @Test
    void crearUsuario_VendedorValido_DebeEncriptarPasswordYGuardarActivo() {
        when(usuarioRepository.existsByEmail("camila@pasteleria.cl")).thenReturn(false);
        when(passwordEncoder.encode("Segura123!")).thenReturn("$2a$10$bcryptHash");
        when(usuarioRepository.save(any(Usuario.class))).thenReturn(vendedorActivo);

        UsuarioResponse resp = usuarioService.crearUsuario(crearRequest);

        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(captor.capture());

        Usuario guardado = captor.getValue();
        assertEquals("$2a$10$bcryptHash", guardado.getPassword());
        assertEquals("VENDEDOR", guardado.getRol());
        assertTrue(guardado.estaActivo());

        assertEquals("Camila Rojas", resp.getNombreCompleto());
        assertEquals("VENDEDOR", resp.getRol());
        assertTrue(resp.getActivo());
    }

    @Test
    void crearUsuario_RolClienteONoAdmitido_DebeLanzarBadRequest() {
        crearRequest.setRol("CLIENTE");

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> usuarioService.crearUsuario(crearRequest)
        );

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void crearUsuario_PasswordsNoCoinciden_DebeLanzarBadRequest() {
        crearRequest.setConfirmarPassword("Otra123!");

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> usuarioService.crearUsuario(crearRequest)
        );

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void crearUsuario_EmailDuplicado_DebeLanzarConflict() {
        when(usuarioRepository.existsByEmail("camila@pasteleria.cl")).thenReturn(true);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> usuarioService.crearUsuario(crearRequest)
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void cambiarEstado_UnicoAdminPropio_DebeBloquearDesactivacion() {
        when(usuarioRepository.findById(1L)).thenReturn(Optional.of(adminActivo));
        when(usuarioRepository.contarActivosPorRol("ADMIN")).thenReturn(1L);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> usuarioService.cambiarEstadoUsuario(1L, false, "admin@pasteleria.cl")
        );

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertTrue(ex.getReason().contains("tu propia cuenta"));
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void cambiarEstado_AdminConOtrosAdminsActivos_DebePermitirDesactivar() {
        when(usuarioRepository.findById(1L)).thenReturn(Optional.of(adminActivo));
        when(usuarioRepository.contarActivosPorRol("ADMIN")).thenReturn(2L);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

        UsuarioResponse resp = usuarioService.cambiarEstadoUsuario(1L, false, "otro@pasteleria.cl");

        assertFalse(resp.getActivo());
    }

    @Test
    void actualizarUsuario_CambioRolUnicoAdmin_DebeBloquearse() {
        ActualizarUsuarioRequest update = new ActualizarUsuarioRequest();
        update.setNombre("Admin");
        update.setApellido("Principal");
        update.setEmail("admin@pasteleria.cl");
        update.setRol("VENDEDOR");

        when(usuarioRepository.findById(1L)).thenReturn(Optional.of(adminActivo));
        when(usuarioRepository.existsByEmailAndIdNot("admin@pasteleria.cl", 1L)).thenReturn(false);
        when(usuarioRepository.contarActivosPorRol("ADMIN")).thenReturn(1L);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> usuarioService.actualizarUsuario(1L, update, "admin@pasteleria.cl")
        );

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void listarUsuarios_DebeRetornarUsuariosSinPassword() {
        when(usuarioRepository.findAllByOrderByIdDesc()).thenReturn(List.of(adminActivo, vendedorActivo));

        List<UsuarioResponse> lista = usuarioService.listarUsuarios();

        assertEquals(2, lista.size());
        assertEquals("Admin Principal", lista.get(0).getNombreCompleto());
    }
}
