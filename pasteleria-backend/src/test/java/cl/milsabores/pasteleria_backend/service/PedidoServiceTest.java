package cl.milsabores.pasteleria_backend.service;

import cl.milsabores.pasteleria_backend.model.ClientePedido;
import cl.milsabores.pasteleria_backend.model.Pedido;
import cl.milsabores.pasteleria_backend.model.PedidoItem;
import cl.milsabores.pasteleria_backend.model.Producto;
import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.PedidoRepository;
import cl.milsabores.pasteleria_backend.repository.ProductoRepository;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PedidoServiceTest {

    @Mock
    private PedidoRepository pedidoRepository;

    @Mock
    private ProductoRepository productoRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @InjectMocks
    private PedidoService pedidoService;

    private Usuario usuario;
    private Producto producto;

    @BeforeEach
    void setUp() {
        usuario = Usuario.builder()
                .id(1L)
                .nombre("Cliente Prueba")
                .email("cliente@correo.cl")
                .rol("CLIENTE")
                .build();

        producto = Producto.builder()
                .id(1L)
                .nombre("Torta de chocolate")
                .precio(15000)
                .stock(10)
                .enOferta(false)
                .build();

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken("cliente@correo.cl", null, new ArrayList<>());
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void crearPedido_StockSuficiente_DescuentaStockYGuardaPedido() {
        when(usuarioRepository.findByEmail("cliente@correo.cl")).thenReturn(Optional.of(usuario));
        when(productoRepository.buscarPorIdConBloqueo(1L)).thenReturn(Optional.of(producto));
        when(pedidoRepository.save(any(Pedido.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ClientePedido cliente = new ClientePedido();
        cliente.setNombre("Cliente Prueba");
        cliente.setEmail("cliente@correo.cl");

        PedidoItem item = new PedidoItem();
        item.setProductoId(1L);
        item.setCantidad(3);

        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setItems(new ArrayList<>(List.of(item)));

        Pedido resultado = pedidoService.crearPedido(pedido);

        assertNotNull(resultado);
        assertEquals(7, producto.getStock(), "El stock del producto debió descontarse de 10 a 7");
        assertEquals(45000, resultado.getTotal(), "Total debe ser 3 * 15000 = 45000");
        assertEquals(3, resultado.getCantidadTotal());
        assertEquals("Pendiente", resultado.getEstado());
        assertEquals(usuario, resultado.getUsuario());

        verify(pedidoRepository, times(1)).save(any(Pedido.class));
    }

    @Test
    void crearPedido_StockInsuficiente_LanzaExcepcion() {
        when(usuarioRepository.findByEmail("cliente@correo.cl")).thenReturn(Optional.of(usuario));

        producto.setStock(2);
        when(productoRepository.buscarPorIdConBloqueo(1L)).thenReturn(Optional.of(producto));

        ClientePedido cliente = new ClientePedido();
        cliente.setNombre("Cliente Prueba");

        PedidoItem item = new PedidoItem();
        item.setProductoId(1L);
        item.setCantidad(5); // Solicita 5 unidades pero sólo hay 2

        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setItems(new ArrayList<>(List.of(item)));

        RuntimeException ex = assertThrows(
                RuntimeException.class,
                () -> pedidoService.crearPedido(pedido)
        );

        assertTrue(ex.getMessage().contains("Stock insuficiente"));
        assertEquals(2, producto.getStock(), "El stock no debe modificarse si la compra falla");
        verify(pedidoRepository, never()).save(any(Pedido.class));
    }

    @Test
    void crearPedido_SinCliente_LanzaIllegalArgumentException() {
        when(usuarioRepository.findByEmail("cliente@correo.cl")).thenReturn(Optional.of(usuario));

        Pedido pedido = new Pedido();
        pedido.setCliente(null);
        pedido.setItems(new ArrayList<>());

        assertThrows(
                IllegalArgumentException.class,
                () -> pedidoService.crearPedido(pedido)
        );
    }

    @Test
    void crearPedido_SinItems_LanzaIllegalArgumentException() {
        when(usuarioRepository.findByEmail("cliente@correo.cl")).thenReturn(Optional.of(usuario));

        ClientePedido cliente = new ClientePedido();
        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setItems(new ArrayList<>());

        assertThrows(
                IllegalArgumentException.class,
                () -> pedidoService.crearPedido(pedido)
        );
    }

    @Test
    void listarMisPedidos_RetornaSoloPedidosDelUsuarioAutenticado() {
        when(usuarioRepository.findByEmail("cliente@correo.cl")).thenReturn(Optional.of(usuario));

        Pedido p1 = new Pedido();
        p1.setId("PED-1");
        when(pedidoRepository.findByUsuarioId(1L)).thenReturn(List.of(p1));

        List<Pedido> misPedidos = pedidoService.listarMisPedidos();

        assertNotNull(misPedidos);
        assertEquals(1, misPedidos.size());
        assertEquals("PED-1", misPedidos.get(0).getId());
        verify(pedidoRepository, times(1)).findByUsuarioId(1L);
    }

    @Test
    void actualizarEstado_CambiaEstadoCorrectamente() {
        Pedido pedidoExistente = new Pedido();
        pedidoExistente.setId("PED-123");
        pedidoExistente.setEstado("Pendiente");

        when(pedidoRepository.findById("PED-123")).thenReturn(Optional.of(pedidoExistente));
        when(pedidoRepository.save(any(Pedido.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Pedido actualizado = pedidoService.actualizarEstado("PED-123", "Entregado");

        assertNotNull(actualizado);
        assertEquals("Entregado", actualizado.getEstado());
        verify(pedidoRepository, times(1)).save(pedidoExistente);
    }
}
