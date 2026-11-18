package cl.milsabores.pasteleria_backend.service;

import cl.milsabores.pasteleria_backend.model.Producto;
import cl.milsabores.pasteleria_backend.repository.ProductoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductoServiceTest {

    @Mock
    private ProductoRepository productoRepository;

    @InjectMocks
    private ProductoService productoService;

    private Producto producto;

    @BeforeEach
    void setUp() {
        producto = Producto.builder()
                .id(1L)
                .nombre("Pie de limón")
                .categoria("Pasteles")
                .precio(3990)
                .stock(10)
                .enOferta(false)
                .descripcion("Delicioso pie de limón")
                .build();
    }

    @Test
    void listarProductos_RetornaLista() {
        when(productoRepository.findAll()).thenReturn(List.of(producto));

        List<Producto> lista = productoService.listarProductos();

        assertNotNull(lista);
        assertEquals(1, lista.size());
        assertEquals("Pie de limón", lista.get(0).getNombre());
    }

    @Test
    void buscarProducto_Existe_RetornaProducto() {
        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto));

        Producto resultado = productoService.buscarProducto(1L);

        assertNotNull(resultado);
        assertEquals("Pie de limón", resultado.getNombre());
    }

    @Test
    void buscarProducto_NoExiste_LanzaExcepcion() {
        when(productoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> productoService.buscarProducto(99L));
    }

    @Test
    void crearProducto_GuardaCorrectamente() {
        when(productoRepository.save(any(Producto.class))).thenReturn(producto);

        Producto creado = productoService.crearProducto(producto);

        assertNotNull(creado);
        verify(productoRepository, times(1)).save(producto);
    }

    @Test
    void actualizarProducto_ActualizaCamposYGuarda() {
        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto));
        when(productoRepository.save(any(Producto.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Producto datosActualizados = Producto.builder()
                .nombre("Pie de limón supremo")
                .categoria("Pasteles")
                .precio(4500)
                .stock(15)
                .enOferta(true)
                .precioOferta(3990)
                .descripcion("Nueva receta")
                .imagen("/img/pie.jpg")
                .build();

        Producto actualizado = productoService.actualizarProducto(1L, datosActualizados);

        assertNotNull(actualizado);
        assertEquals("Pie de limón supremo", actualizado.getNombre());
        assertEquals(4500, actualizado.getPrecio());
        assertEquals(15, actualizado.getStock());
        assertTrue(actualizado.getEnOferta());
        verify(productoRepository, times(1)).save(producto);
    }

    @Test
    void eliminarProducto_EliminaCorrectamente() {
        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto));

        productoService.eliminarProducto(1L);

        verify(productoRepository, times(1)).delete(producto);
    }
}
