
package cl.milsabores.pasteleria_backend.repository;

import cl.milsabores.pasteleria_backend.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    @Query(
        value = "SELECT * FROM productos WHERE id = :id FOR UPDATE",
        nativeQuery = true
    )
    Optional<Producto> buscarPorIdConBloqueo(@Param("id") Long id);
}
