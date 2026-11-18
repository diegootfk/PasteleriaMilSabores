
package cl.milsabores.pasteleria_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private Long id;
    private String nombre;
    private String email;
    private String rol;
    private String mensaje;
}
