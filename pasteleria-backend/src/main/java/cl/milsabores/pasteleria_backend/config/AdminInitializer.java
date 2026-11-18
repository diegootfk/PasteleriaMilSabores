
package cl.milsabores.pasteleria_backend.config;

import cl.milsabores.pasteleria_backend.model.Usuario;
import cl.milsabores.pasteleria_backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) {

        if (usuarioRepository.existsByEmail(adminEmail)) {
            System.out.println("El administrador ya existe.");
            return;
        }

        Usuario administrador = Usuario.builder()
            .nombre("Administrador General")
            .email(adminEmail.trim().toLowerCase())
            .password(passwordEncoder.encode(adminPassword))
            .rol("ADMIN")
            .build();

        usuarioRepository.save(administrador);

        System.out.println("Administrador creado correctamente.");
    }
}
