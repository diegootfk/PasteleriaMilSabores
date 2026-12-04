package cl.milsabores.pasteleria_backend.config;

import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminInitializerTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Test
    void noCreaAdminSiFaltanVariablesDeEntorno() {
        AdminInitializer initializer = new AdminInitializer(usuarioRepository, passwordEncoder);
        ReflectionTestUtils.setField(initializer, "adminEmail", "");
        ReflectionTestUtils.setField(initializer, "adminPassword", "");

        when(usuarioRepository.existsByRolIgnoreCase("ADMIN")).thenReturn(false);

        initializer.run();

        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void creaAdminInicialCuandoVariablesEstanConfiguradasYNoExisteAdmin() {
        AdminInitializer initializer = new AdminInitializer(usuarioRepository, passwordEncoder);
        ReflectionTestUtils.setField(initializer, "adminNombre", "Admin");
        ReflectionTestUtils.setField(initializer, "adminApellido", "Inicial");
        ReflectionTestUtils.setField(initializer, "adminEmail", "admin@empresa.cl");
        ReflectionTestUtils.setField(initializer, "adminPassword", "SuperSegura123!");

        when(usuarioRepository.existsByRolIgnoreCase("ADMIN")).thenReturn(false);
        when(usuarioRepository.existsByEmail("admin@empresa.cl")).thenReturn(false);
        when(passwordEncoder.encode("SuperSegura123!")).thenReturn("encodedHash");

        initializer.run();

        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(captor.capture());

        Usuario creado = captor.getValue();
        assertEquals("admin@empresa.cl", creado.getEmail());
        assertEquals("ADMIN", creado.getRol());
        assertEquals("encodedHash", creado.getPassword());
        assertTrue(creado.estaActivo());
    }

    @Test
    void omiteCreacionSiYaExisteUnAdministrador() {
        AdminInitializer initializer = new AdminInitializer(usuarioRepository, passwordEncoder);
        when(usuarioRepository.existsByRolIgnoreCase("ADMIN")).thenReturn(true);

        initializer.run();

        verify(usuarioRepository, never()).save(any());
    }
}
