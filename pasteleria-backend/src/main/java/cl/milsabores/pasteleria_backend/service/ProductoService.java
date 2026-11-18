
package cl.milsabores.pasteleria_backend.service;

import cl.milsabores.pasteleria_backend.model.Producto;
import cl.milsabores.pasteleria_backend.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;

    // Listar todos los productos
    public List<Producto> listarProductos() {
        return productoRepository.findAll();
    }

    // Buscar un producto por su ID
    public Producto buscarProducto(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Producto no encontrado con ID: " + id));
    }

    // Registrar un producto
    public Producto crearProducto(Producto producto) {
        producto.setId(null);
        return productoRepository.save(producto);
    }

    // Actualizar un producto
    public Producto actualizarProducto(Long id, Producto productoActualizado) {
        Producto productoExistente = buscarProducto(id);

        productoExistente.setNombre(productoActualizado.getNombre());
        productoExistente.setCategoria(productoActualizado.getCategoria());
        productoExistente.setPrecio(productoActualizado.getPrecio());
        productoExistente.setDescripcion(productoActualizado.getDescripcion());
        productoExistente.setImagen(productoActualizado.getImagen());
        productoExistente.setEnOferta(productoActualizado.getEnOferta());
        productoExistente.setPrecioOferta(productoActualizado.getPrecioOferta());
        productoExistente.setStock(productoActualizado.getStock());

        return productoRepository.save(productoExistente);
    }

    // Eliminar un producto
    public void eliminarProducto(Long id) {
        Producto producto = buscarProducto(id);
        productoRepository.delete(producto);
    }
}
