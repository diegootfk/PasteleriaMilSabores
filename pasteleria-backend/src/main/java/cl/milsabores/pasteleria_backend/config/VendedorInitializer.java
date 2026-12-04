package cl.milsabores.pasteleria_backend.config;

import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Slf4j
@Component
@RequiredArgsConstructor
public class VendedorInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.vendedor.nombre:Vendedor}")
    private String vendedorNombre;

    @Value("${app.vendedor.apellido:Principal}")
    private String vendedorApellido;

    @Value("${app.vendedor.email:}")
    private String vendedorEmail;

    @Value("${app.vendedor.password:}")
    private String vendedorPassword;

    @Override
    public void run(String... args) {
        if (!StringUtils.hasText(vendedorEmail) || !StringUtils.hasText(vendedorPassword)) {
            return;
        }

        String emailNormalizado = vendedorEmail.trim().toLowerCase();

        if (vendedorPassword.length() < 8) {
            log.error("APP_VENDEDOR_PASSWORD debe tener al menos 8 caracteres. No se creó el vendedor inicial.");
            return;
        }

        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            log.info("El vendedor inicial {} ya existe.", emailNormalizado);
            return;
        }

        Usuario vendedor = Usuario.builder()
                .nombre(StringUtils.hasText(vendedorNombre) ? vendedorNombre.trim() : "Vendedor")
                .apellido(StringUtils.hasText(vendedorApellido) ? vendedorApellido.trim() : "Principal")
                .email(emailNormalizado)
                .password(passwordEncoder.encode(vendedorPassword))
                .rol("VENDEDOR")
                .activo(true)
                .build();

        usuarioRepository.save(vendedor);
        log.info("Vendedor inicial creado correctamente para el correo: {}", emailNormalizado);
    }
}
