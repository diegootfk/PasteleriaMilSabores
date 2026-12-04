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
public class AdminInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.nombre:Administrador}")
    private String adminNombre;

    @Value("${app.admin.apellido:General}")
    private String adminApellido;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (usuarioRepository.existsByRolIgnoreCase("ADMIN")) {
            log.info("Ya existe al menos un administrador registrado en el sistema.");
            return;
        }

        if (!StringUtils.hasText(adminEmail) || !StringUtils.hasText(adminPassword)) {
            log.warn("No existe ningún administrador en la base de datos y no se configuraron APP_ADMIN_EMAIL / APP_ADMIN_PASSWORD. Define estas variables de entorno para crear el administrador inicial.");
            return;
        }

        String emailNormalizado = adminEmail.trim().toLowerCase();

        if (adminPassword.length() < 8) {
            log.error("APP_ADMIN_PASSWORD debe tener al menos 8 caracteres. No se creó el administrador inicial.");
            return;
        }

        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            log.warn("El correo {} ya existe en la base de datos. No se creó un nuevo administrador.", emailNormalizado);
            return;
        }

        Usuario administrador = Usuario.builder()
                .nombre(StringUtils.hasText(adminNombre) ? adminNombre.trim() : "Administrador")
                .apellido(StringUtils.hasText(adminApellido) ? adminApellido.trim() : "General")
                .email(emailNormalizado)
                .password(passwordEncoder.encode(adminPassword))
                .rol("ADMIN")
                .activo(true)
                .build();

        usuarioRepository.save(administrador);
        log.info("Administrador inicial creado correctamente para el correo: {}", emailNormalizado);
    }
}
