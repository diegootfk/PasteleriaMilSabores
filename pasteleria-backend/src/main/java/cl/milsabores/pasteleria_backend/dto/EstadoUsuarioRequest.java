package cl.milsabores.pasteleria_backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EstadoUsuarioRequest {

    @NotNull(message = "El estado activo es obligatorio")
    private Boolean activo;
}
