package cl.milsabores.pasteleria_backend.controller;

import cl.milsabores.pasteleria_backend.dto.ActualizarUsuarioRequest;
import cl.milsabores.pasteleria_backend.dto.CrearUsuarioRequest;
import cl.milsabores.pasteleria_backend.dto.EstadoUsuarioRequest;
import cl.milsabores.pasteleria_backend.dto.UsuarioResponse;
import cl.milsabores.pasteleria_backend.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> listarUsuarios() {
        return ResponseEntity.ok(usuarioService.listarUsuarios());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> obtenerUsuario(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerUsuarioPorId(id));
    }

    @PostMapping
    public ResponseEntity<UsuarioResponse> crearUsuario(
            @Valid @RequestBody CrearUsuarioRequest request) {
        UsuarioResponse creado = usuarioService.crearUsuario(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(creado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> actualizarUsuario(
            @PathVariable Long id,
            @Valid @RequestBody ActualizarUsuarioRequest request,
            Authentication authentication) {
        String emailAdmin = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(usuarioService.actualizarUsuario(id, request, emailAdmin));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<UsuarioResponse> cambiarEstado(
            @PathVariable Long id,
            @Valid @RequestBody EstadoUsuarioRequest request,
            Authentication authentication) {
        String emailAdmin = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(
                usuarioService.cambiarEstadoUsuario(id, request.getActivo(), emailAdmin)
        );
    }
}
