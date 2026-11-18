package cl.milsabores.pasteleria_backend;

import cl.milsabores.pasteleria_backend.model.ClientePedido;
import cl.milsabores.pasteleria_backend.model.Pedido;
import cl.milsabores.pasteleria_backend.model.PedidoItem;
import cl.milsabores.pasteleria_backend.model.Producto;
import cl.milsabores.pasteleria_backend.repository.ProductoRepository;
import cl.milsabores.pasteleria_backend.service.PedidoService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class PedidoIntegrationTest {

    @Autowired
    private PedidoService pedidoService;

    @Autowired
    private ProductoRepository productoRepository;

    @BeforeEach
    void setUp() {
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken("prueba@correo.cl", null, new ArrayList<>());
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void testCrearPedidoReal() {
        Producto producto = productoRepository.findAll().stream()
                .filter(p -> p.getStock() != null && p.getStock() > 0)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No hay productos con stock"));

        ClientePedido cliente = new ClientePedido();
        cliente.setNombre("Test Cliente");
        cliente.setEmail("prueba@correo.cl");
        cliente.setTelefono("912345678");
        cliente.setDireccion("Calle 123");
        cliente.setComuna("Santiago");
        cliente.setRegion("Metropolitana");
        cliente.setIndicaciones("Dejar en conserjería");

        PedidoItem item = new PedidoItem();
        item.setProductoId(producto.getId());
        item.setCantidad(1);
        item.setNombre(producto.getNombre());
        item.setPrecio(producto.getPrecio());
        item.setSubtotal(producto.getPrecio());

        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setItems(new ArrayList<>(List.of(item)));

        Pedido guardado = pedidoService.crearPedido(pedido);
        assertNotNull(guardado);
        assertNotNull(guardado.getId());
        assertFalse(guardado.getItems().isEmpty());
    }
}
