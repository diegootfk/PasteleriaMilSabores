
package cl.milsabores.pasteleria_backend.controller;

import cl.milsabores.pasteleria_backend.model.Pedido;
import cl.milsabores.pasteleria_backend.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    // ADMIN o VENDEDOR: consultar todos los pedidos
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'VENDEDOR')")
    public ResponseEntity<List<Pedido>> listarPedidos() {
        return ResponseEntity.ok(pedidoService.listarPedidos());
    }

    // ADMIN o VENDEDOR: consultar un pedido por ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'VENDEDOR')")
    public ResponseEntity<Pedido> obtenerPedido(
            @PathVariable String id) {

        return ResponseEntity.ok(
                pedidoService.obtenerPedidoPorId(id)
        );
    }

    // CLIENTE o ADMIN: consultar sus propios pedidos
    @GetMapping("/mis-pedidos")
    @PreAuthorize("hasAnyRole('CLIENTE', 'ADMIN')")
    public ResponseEntity<List<Pedido>> listarMisPedidos() {

        return ResponseEntity.ok(
                pedidoService.listarMisPedidos()
        );
    }

    // CLIENTE o ADMIN: consultar uno de sus propios pedidos
    @GetMapping("/mis-pedidos/{id}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'ADMIN')")
    public ResponseEntity<Pedido> obtenerMiPedido(
            @PathVariable String id) {

        return ResponseEntity.ok(
                pedidoService.obtenerMiPedidoPorId(id)
        );
    }

    // CLIENTE o ADMIN: crear pedido
    @PostMapping
    @PreAuthorize("hasAnyRole('CLIENTE', 'ADMIN')")
    public ResponseEntity<Pedido> crearPedido(
            @Valid @RequestBody Pedido pedido) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pedidoService.crearPedido(pedido));
    }

    // ADMIN: actualizar estado del pedido
    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Pedido> actualizarEstado(
            @PathVariable String id,
            @RequestBody Map<String, String> datos) {

        return ResponseEntity.ok(
                pedidoService.actualizarEstado(
                        id,
                        datos.get("estado")
                )
        );
    }
}
