package cl.milsabores.pasteleria_backend.dto;

import cl.milsabores.pasteleria_backend.model.Usuario;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
@AllArgsConstructor
public class UsuarioResponse {

    private Long id;
    private String nombre;
    private String apellido;
    private String nombreCompleto;
    private String email;
    private String rol;
    private Boolean activo;
    private LocalDateTime fechaRegistro;

    public static UsuarioResponse desdeEntidad(Usuario usuario) {
        return UsuarioResponse.builder()
                .id(usuario.getId())
                .nombre(usuario.getNombre())
                .apellido(usuario.getApellido() != null ? usuario.getApellido() : "")
                .nombreCompleto(usuario.getNombreCompleto())
                .email(usuario.getEmail())
                .rol(usuario.getRol())
                .activo(usuario.estaActivo())
                .fechaRegistro(usuario.getFechaRegistro())
                .build();
    }
}
