
package cl.milsabores.pasteleria_backend.controller;

import cl.milsabores.pasteleria_backend.dto.AuthResponse;
import cl.milsabores.pasteleria_backend.dto.LoginRequest;
import cl.milsabores.pasteleria_backend.dto.RegistroRequest;
import cl.milsabores.pasteleria_backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/registro")
    public ResponseEntity<AuthResponse> registrar(
            @Valid @RequestBody RegistroRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(authService.registrar(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> iniciarSesion(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                authService.iniciarSesion(request)
        );
    }
}
