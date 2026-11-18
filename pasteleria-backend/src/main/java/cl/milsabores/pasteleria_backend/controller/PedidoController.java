
package cl.milsabores.pasteleria_backend.controller;

import cl.milsabores.pasteleria_backend.model.Pedido;
import cl.milsabores.pasteleria_backend.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    // ADMIN: consultar todos los pedidos
    @GetMapping
    public ResponseEntity<List<Pedido>> listarPedidos() {
        return ResponseEntity.ok(pedidoService.listarPedidos());
    }

    // ADMIN: consultar un pedido por ID
    @GetMapping("/{id}")
    public ResponseEntity<Pedido> obtenerPedido(
            @PathVariable String id) {

        return ResponseEntity.ok(
                pedidoService.obtenerPedidoPorId(id)
        );
    }

    // CLIENTE: consultar sus propios pedidos
    @GetMapping("/mis-pedidos")
    public ResponseEntity<List<Pedido>> listarMisPedidos() {

        return ResponseEntity.ok(
                pedidoService.listarMisPedidos()
        );
    }

    // CLIENTE: consultar uno de sus propios pedidos
    @GetMapping("/mis-pedidos/{id}")
    public ResponseEntity<Pedido> obtenerMiPedido(
            @PathVariable String id) {

        return ResponseEntity.ok(
                pedidoService.obtenerMiPedidoPorId(id)
        );
    }

    // CLIENTE o ADMIN: crear pedido
    @PostMapping
    public ResponseEntity<Pedido> crearPedido(
            @Valid @RequestBody Pedido pedido) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pedidoService.crearPedido(pedido));
    }

    // ADMIN: actualizar estado del pedido
    @PatchMapping("/{id}/estado")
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
