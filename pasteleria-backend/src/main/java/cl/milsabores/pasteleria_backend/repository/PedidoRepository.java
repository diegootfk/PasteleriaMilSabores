
package cl.milsabores.pasteleria_backend.repository;

import cl.milsabores.pasteleria_backend.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, String> {

    // Buscar todos los pedidos de un usuario
    List<Pedido> findByUsuarioId(Long usuarioId);

    // Buscar un pedido específico perteneciente a un usuario
    Optional<Pedido> findByIdAndUsuarioId(String id, Long usuarioId);
}
