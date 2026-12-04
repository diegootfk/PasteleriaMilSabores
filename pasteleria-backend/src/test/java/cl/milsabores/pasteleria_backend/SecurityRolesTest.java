package cl.milsabores.pasteleria_backend;

import cl.milsabores.pasteleria_backend.config.SecurityConfig;
import cl.milsabores.pasteleria_backend.controller.PedidoController;
import cl.milsabores.pasteleria_backend.controller.ProductoController;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import cl.milsabores.pasteleria_backend.security.JwtAuthenticationFilter;
import cl.milsabores.pasteleria_backend.security.JwtService;
import cl.milsabores.pasteleria_backend.service.PedidoService;
import cl.milsabores.pasteleria_backend.service.ProductoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {ProductoController.class, PedidoController.class})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class SecurityRolesTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProductoService productoService;

    @MockitoBean
    private PedidoService pedidoService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UsuarioRepository usuarioRepository;

    @Test
    @WithMockUser(username = "vendedor@pasteleria.cl", roles = {"VENDEDOR"})
    void vendedorPuedeConsultarProductosYPedidos() throws Exception {
        when(productoService.listarProductos()).thenReturn(List.of());
        when(pedidoService.listarPedidos()).thenReturn(List.of());

        mockMvc.perform(get("/api/productos"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/pedidos"))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(username = "vendedor@pasteleria.cl", roles = {"VENDEDOR"})
    void vendedorNoPuedeModificarProductosNiPedidos() throws Exception {
        String productoJson = """
                {
                  "nombre": "Torta Test",
                  "categoria": "Tortas",
                  "precio": 10000,
                  "stock": 5
                }
                """;

        mockMvc.perform(post("/api/productos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productoJson))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/productos/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productoJson))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/productos/1"))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/pedidos/PED-1/estado")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"estado\":\"Entregado\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/pedidos/mis-pedidos"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "cliente@correo.cl", roles = {"CLIENTE"})
    void clienteNoPuedeConsultarTodosLosPedidosNiModificarProductos() throws Exception {
        when(productoService.listarProductos()).thenReturn(List.of());

        mockMvc.perform(get("/api/productos"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/pedidos"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/productos/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@pasteleria.cl", roles = {"ADMIN"})
    void adminConservaAccesoAPedidos() throws Exception {
        when(pedidoService.listarPedidos()).thenReturn(List.of());

        mockMvc.perform(get("/api/pedidos"))
                .andExpect(status().isOk());
    }
}
