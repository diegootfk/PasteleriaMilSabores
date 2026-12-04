package cl.milsabores.pasteleria_backend;

import cl.milsabores.pasteleria_backend.config.SecurityConfig;
import cl.milsabores.pasteleria_backend.controller.AuthController;
import cl.milsabores.pasteleria_backend.controller.UsuarioController;
import cl.milsabores.pasteleria_backend.dto.AuthResponse;
import cl.milsabores.pasteleria_backend.dto.UsuarioResponse;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import cl.milsabores.pasteleria_backend.security.JwtAuthenticationFilter;
import cl.milsabores.pasteleria_backend.security.JwtService;
import cl.milsabores.pasteleria_backend.service.AuthService;
import cl.milsabores.pasteleria_backend.service.UsuarioService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {UsuarioController.class, AuthController.class})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class UsuarioControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UsuarioService usuarioService;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UsuarioRepository usuarioRepository;

    @Test
    void sinToken_EndpointUsuariosDebeRetornar401() throws Exception {
        mockMvc.perform(get("/api/usuarios"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenInvalido_DebeRetornar401() throws Exception {
        when(jwtService.validarToken("token-invalido")).thenReturn(false);

        mockMvc.perform(get("/api/usuarios")
                        .header("Authorization", "Bearer token-invalido"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "cliente@correo.cl", roles = {"CLIENTE"})
    void cliente_NoPuedeAccederAGestionDeUsuarios() throws Exception {
        mockMvc.perform(get("/api/usuarios"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre": "Nuevo",
                                  "apellido": "Admin",
                                  "email": "nuevo@pasteleria.cl",
                                  "password": "Password123!",
                                  "confirmarPassword": "Password123!",
                                  "rol": "ADMIN"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "vendedor@pasteleria.cl", roles = {"VENDEDOR"})
    void vendedor_NoPuedeAccederAGestionDeUsuarios() throws Exception {
        mockMvc.perform(get("/api/usuarios"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/usuarios/1"))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/usuarios/1/estado")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"activo\":false}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@pasteleria.cl", roles = {"ADMIN"})
    void admin_PuedeListarYCrearUsuariosSinExponerPassword() throws Exception {
        UsuarioResponse resp = UsuarioResponse.builder()
                .id(10L)
                .nombre("Lucía")
                .apellido("Soto")
                .nombreCompleto("Lucía Soto")
                .email("lucia@pasteleria.cl")
                .rol("VENDEDOR")
                .activo(true)
                .fechaRegistro(LocalDateTime.now())
                .build();

        when(usuarioService.listarUsuarios()).thenReturn(List.of(resp));
        when(usuarioService.crearUsuario(any())).thenReturn(resp);
        when(usuarioService.cambiarEstadoUsuario(eq(10L), eq(false), eq("admin@pasteleria.cl")))
                .thenReturn(UsuarioResponse.builder()
                        .id(10L)
                        .nombre("Lucía")
                        .apellido("Soto")
                        .nombreCompleto("Lucía Soto")
                        .email("lucia@pasteleria.cl")
                        .rol("VENDEDOR")
                        .activo(false)
                        .build());

        mockMvc.perform(get("/api/usuarios"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email").value("lucia@pasteleria.cl"))
                .andExpect(jsonPath("$[0].password").doesNotExist());

        mockMvc.perform(post("/api/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre": "Lucía",
                                  "apellido": "Soto",
                                  "email": "lucia@pasteleria.cl",
                                  "password": "Password123!",
                                  "confirmarPassword": "Password123!",
                                  "rol": "VENDEDOR"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rol").value("VENDEDOR"))
                .andExpect(jsonPath("$.password").doesNotExist());

        mockMvc.perform(patch("/api/usuarios/10/estado")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"activo\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activo").value(false));
    }

    @Test
    void registroPublico_SiempreRetornaClienteAunqueEnvienRolAdmin() throws Exception {
        when(authService.registrar(any())).thenReturn(
                new AuthResponse("jwt", 5L, "Ana", "ana@correo.cl", "CLIENTE", "Cuenta creada correctamente.")
        );

        mockMvc.perform(post("/api/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre": "Ana",
                                  "email": "ana@correo.cl",
                                  "password": "password123",
                                  "rol": "ADMIN"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rol").value("CLIENTE"));
    }
}
