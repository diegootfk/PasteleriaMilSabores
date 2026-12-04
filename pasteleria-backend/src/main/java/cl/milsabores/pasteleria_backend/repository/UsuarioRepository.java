package cl.milsabores.pasteleria_backend.repository;

import cl.milsabores.pasteleria_backend.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Long id);

    boolean existsByRolIgnoreCase(String rol);

    List<Usuario> findAllByOrderByIdDesc();

    @Query("SELECT COUNT(u) FROM Usuario u WHERE UPPER(u.rol) = UPPER(:rol) AND (u.activo IS NULL OR u.activo = true)")
    long contarActivosPorRol(@Param("rol") String rol);
}
