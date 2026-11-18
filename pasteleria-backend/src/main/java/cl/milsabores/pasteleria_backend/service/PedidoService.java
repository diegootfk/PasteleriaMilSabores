package cl.milsabores.pasteleria_backend.service;

import cl.milsabores.pasteleria_backend.model.Pedido;
import cl.milsabores.pasteleria_backend.model.PedidoItem;
import cl.milsabores.pasteleria_backend.model.Producto;
import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.PedidoRepository;
import cl.milsabores.pasteleria_backend.repository.ProductoRepository;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    // Obtener el usuario autenticado mediante JWT
    private Usuario obtenerUsuarioAutenticado() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
        || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new RuntimeException("Debes iniciar sesión");
        }

        String email = authentication.getName();

        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "No se encontró el usuario autenticado"
                ));
    }

    // Listar todos los pedidos (administrador)
    @Transactional(readOnly = true)
    public List<Pedido> listarPedidos() {
        return pedidoRepository.findAll();
    }

    // Obtener un pedido por ID
    @Transactional(readOnly = true)
    public Pedido obtenerPedidoPorId(String id) {
        return pedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Pedido no encontrado con ID: " + id
                ));
    }

    // Listar pedidos del usuario autenticado
    @Transactional(readOnly = true)
    public List<Pedido> listarMisPedidos() {

        Usuario usuario = obtenerUsuarioAutenticado();

        return pedidoRepository.findByUsuarioId(usuario.getId());
    }

    // Obtener un pedido propio por ID
    @Transactional(readOnly = true)
    public Pedido obtenerMiPedidoPorId(String id) {

        Usuario usuario = obtenerUsuarioAutenticado();

        return pedidoRepository.findByIdAndUsuarioId(
                id,
                usuario.getId()
        ).orElseThrow(() -> new RuntimeException(
                "Pedido no encontrado"
        ));
    }

    // Crear un pedido
    @Transactional
    public Pedido crearPedido(Pedido pedido) {

        Usuario usuario = obtenerUsuarioAutenticado();

        if (pedido.getCliente() == null) {
            throw new IllegalArgumentException(
                    "Debes ingresar los datos del cliente"
            );
        }

        if (pedido.getItems() == null || pedido.getItems().isEmpty()) {
            throw new IllegalArgumentException(
                    "El pedido debe contener al menos un producto"
            );
        }

        // Lista temporal de items con datos verificados del servidor
        List<PedidoItem> itemsProcesados = new ArrayList<>();

        int total = 0;
        int cantidadTotal = 0;

        for (PedidoItem itemRecibido : pedido.getItems()) {

            if (itemRecibido.getProductoId() == null) {
                throw new IllegalArgumentException(
                        "Falta el ID de un producto"
                );
            }

            if (itemRecibido.getCantidad() == null
                    || itemRecibido.getCantidad() <= 0) {
                throw new IllegalArgumentException(
                        "La cantidad debe ser mayor que cero"
                );
            }

            Producto producto = productoRepository
                    .buscarPorIdConBloqueo(itemRecibido.getProductoId())
                    .orElseThrow(() -> new RuntimeException(
                            "No existe el producto con ID: "
                                    + itemRecibido.getProductoId()
                    ));

            int precioFinal = producto.getPrecio();

            if (Boolean.TRUE.equals(producto.getEnOferta())
                    && producto.getPrecioOferta() != null
                    && producto.getPrecioOferta() > 0
                    && producto.getPrecioOferta() < producto.getPrecio()) {

                precioFinal = producto.getPrecioOferta();
            }

            int stockActual = producto.getStock() == null
                    ? 0
                    : producto.getStock();

            int cantidad = itemRecibido.getCantidad();

            if (stockActual < cantidad) {
                throw new RuntimeException(
                        "Stock insuficiente para: "
                                + producto.getNombre()
                                + ". Stock disponible: " + stockActual
                );
            }

            int subtotal = Math.multiplyExact(precioFinal, cantidad);

            total = Math.addExact(total, subtotal);
            cantidadTotal = Math.addExact(cantidadTotal, cantidad);

            // Crear el item con datos verificados
            PedidoItem item = new PedidoItem();
            item.setProductoId(producto.getId());
            item.setNombre(producto.getNombre());
            item.setPrecio(precioFinal);
            item.setCantidad(cantidad);
            item.setSubtotal(subtotal);

            itemsProcesados.add(item);

            // Descontar stock
            producto.setStock(stockActual - cantidad);
        }

        // Actualizar la colección de items manteniendo la relación bidireccional consistente
        pedido.getItems().clear();
        for (PedidoItem item : itemsProcesados) {
            pedido.agregarItem(item);
        }

        // Generar los datos del pedido en el servidor
        pedido.setFecha(LocalDateTime.now());
        pedido.setTotal(total);
        pedido.setCantidadTotal(cantidadTotal);
        pedido.setEstado("Pendiente");
        pedido.setUsuario(usuario);

        return pedidoRepository.save(pedido);
    }

    // Actualizar estado de un pedido (administrador)
    @Transactional
    public Pedido actualizarEstado(String id, String estado) {

        if (estado == null || estado.isBlank()) {
            throw new IllegalArgumentException(
                    "Debes indicar un estado"
            );
        }

        Pedido pedido = obtenerPedidoPorId(id);
        pedido.setEstado(estado);

        return pedidoRepository.save(pedido);
    }
}
